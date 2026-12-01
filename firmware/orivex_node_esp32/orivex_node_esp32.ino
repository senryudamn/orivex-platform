/*
 * ORIVEX GATEWAY & FINISH STATION — NodeMCU ESP-32S (38-Pin USB-C CP2102)
 * Peran:
 *   1. Membaca tap NFC di pos FINISH (PN532 I2C, SDA=21, SCL=22)
 *   2. Menerima paket PUNCH nirkabel dari ESP32-C3 SuperMini (POS31) via ESP-NOW
 *   3. Mengirim seluruh PUNCH langsung ke /console via USB-C Web Serial (115200 baud)
 *   4. Menerima perintah "SYNC,<epoch_ms>" dari /console -> update RTC & broadcast ESP-NOW
 *   5. (Opsional) Jika ENABLE_WIFI_CLOUD = true, kirim HTTPS POST ke Cloudflare Pages
 */

#include <Arduino.h>
#include <Wire.h>
#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <Adafruit_PN532.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <RTClib.h>

// ===================== KONFIGURASI PIN NodeMCU ESP-32S =====================
#define PIN_SDA      21
#define PIN_SCL      22
#define PIN_BUZZER   25
#define PIN_LED_OK   26
#define PIN_LED_ERR  27
#define PIN_BTN_TEST 33   // Tombol tes fisik ke GND (simulasi tap bila belum ada kartu)

#define STATION_CODE "FINISH"
#define ESPNOW_CHANNEL 1

// Struktur paket ESP-NOW (identik persis antara ESP32-C3 & NodeMCU ESP-32S)
typedef struct __attribute__((packed)) {
  uint8_t  msgType;         // 1 = PUNCH dari node lapangan, 2 = SYNC jam dari Gateway
  char     stationCode[8];  // "POS31", "POS32", "START", "FINISH"
  char     tagUid[20];      // Hex UID gelang RFID
  uint64_t timestampMs;     // Epoch ms
  uint16_t batteryMv;       // Tegangan baterai mV
} OrivexPacket;

// Pemetaan UID gelang demo (opsional — jika belum tahu UID, biarkan kosong lalu pakai 1-klik Bind di /console!)
struct TagMap { const char* uid; const char* bib; };
const TagMap DEMO_TAGS[] = {
  { "04A1B2C301", "01" },
  { "04A1B2C307", "07" },
  { "04A1B2C308", "08" },
  { "04A1B2C309", "09" },
};

Adafruit_PN532 nfc(-1, -1); // Mode I2C tanpa pin IRQ/Reset wajib
Adafruit_SSD1306 display(128, 64, &Wire, -1);
RTC_DS3231 rtc;

bool hasNfc = false;
bool hasOled = false;
bool hasRtc = false;

// Jam fallback berbasis millis() bila DS3231 belum terpasang
uint64_t clockAnchorEpochMs = 1797559080000ULL; // Default: 2026-12-18 08:58:00 WIB
uint32_t clockAnchorMillis  = 0;

uint8_t broadcastAddr[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
volatile bool pendingRx = false;
OrivexPacket rxPacket;

String lastUid = "";
uint32_t lastTapMs = 0;
uint32_t lastBtnMs = 0;

// ===================== UTILITAS WAKTU, OLED & BUZZER =====================
uint64_t getNowEpochMs() {
  if (hasRtc) {
    DateTime now = rtc.now();
    return (uint64_t)now.unixtime() * 1000ULL + (millis() % 1000);
  }
  return clockAnchorEpochMs + (uint64_t)(millis() - clockAnchorMillis);
}

void setClockEpochMs(uint64_t epochMs) {
  clockAnchorEpochMs = epochMs;
  clockAnchorMillis = millis();
  if (hasRtc) {
    rtc.adjust(DateTime((uint32_t)(epochMs / 1000ULL)));
  }
}

void beepFeedback(bool ok) {
  digitalWrite(ok ? PIN_LED_OK : PIN_LED_ERR, HIGH);
  tone(PIN_BUZZER, ok ? 2700 : 880, ok ? 90 : 220);
  delay(ok ? 110 : 240);
  noTone(PIN_BUZZER);
  digitalWrite(ok ? PIN_LED_OK : PIN_LED_ERR, LOW);
}

void updateOled(const String& l1, const String& l2, const String& l3) {
  if (!hasOled) return;
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("ORIVEX GATEWAY FINISH");
  display.drawLine(0, 11, 127, 11, SSD1306_WHITE);
  display.setCursor(0, 18); display.println(l1);
  display.setCursor(0, 34); display.println(l2);
  display.setCursor(0, 50); display.println(l3);
  display.display();
}

String lookupBib(const String& uid) {
  for (size_t i = 0; i < sizeof(DEMO_TAGS) / sizeof(DEMO_TAGS[0]); i++) {
    if (uid.equalsIgnoreCase(DEMO_TAGS[i].uid)) return String(DEMO_TAGS[i].bib);
  }
  return "AUTO"; // Akan otomatis memunculkan pita 1-Klik Pasang Gelang di /console
}

void emitPunchToSerial(const String& station, const String& uid, uint64_t tsMs) {
  String bib = lookupBib(uid);
  Serial.print("PUNCH,");
  Serial.print(bib);
  Serial.print(",");
  Serial.print(station);
  Serial.print(",");
  Serial.print(uid);
  Serial.print(",");
  Serial.println((unsigned long long)tsMs);
}

// ===================== CALLBACK ESP-NOW (CORE 2.x & 3.x) =====================
#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
void onEspNowRecv(const esp_now_recv_info_t* info, const uint8_t* data, int len) {
  (void)info;
#else
void onEspNowRecv(const uint8_t* mac, const uint8_t* data, int len) {
  (void)mac;
#endif
  if (len == (int)sizeof(OrivexPacket)) {
    memcpy((void*)&rxPacket, data, sizeof(OrivexPacket));
    pendingRx = true;
  }
}

void broadcastTimeSync(uint64_t epochMs) {
  OrivexPacket pkt;
  memset(&pkt, 0, sizeof(pkt));
  pkt.msgType = 2;
  strncpy(pkt.stationCode, STATION_CODE, sizeof(pkt.stationCode) - 1);
  pkt.timestampMs = epochMs;
  pkt.batteryMv = 4200;
  esp_now_send(broadcastAddr, (uint8_t*)&pkt, sizeof(pkt));

  Serial.print("SYNC_OK,");
  Serial.print(STATION_CODE);
  Serial.print(",");
  Serial.print((unsigned long long)epochMs);
  Serial.println(",4.20V,100%");
}

void handleSerialCommands() {
  if (!Serial.available()) return;
  String cmd = Serial.readStringUntil('\n');
  cmd.trim();
  if (cmd.startsWith("SYNC,")) {
    uint64_t epochMs = strtoull(cmd.substring(5).c_str(), nullptr, 10);
    if (epochMs > 1600000000000ULL) {
      setClockEpochMs(epochMs);
      broadcastTimeSync(epochMs);
      beepFeedback(true);
      updateOled("ESP-NOW SYNC SENT", "BROADCAST -> POS31", "STATUS: OK");
    }
  } else if (cmd == "PING") {
    Serial.println("PONG,ORIVEX_ESP32S_GATEWAY");
  }
}

// ===================== SETUP & LOOP =====================
void setup() {
  Serial.begin(115200);
  delay(400);

  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_LED_OK, OUTPUT);
  pinMode(PIN_LED_ERR, OUTPUT);
  pinMode(PIN_BTN_TEST, INPUT_PULLUP);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(400000);

  // Auto-detect OLED SSD1306 (0x3C)
  hasOled = display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  if (hasOled) updateOled("BOOTING...", "NodeMCU ESP-32S", "INIT I2C & ESP-NOW");

  // Auto-detect DS3231 RTC (0x68)
  hasRtc = rtc.begin();
  if (hasRtc && rtc.lostPower()) {
    rtc.adjust(DateTime(2026, 12, 18, 8, 58, 0));
  }

  // Auto-detect PN532 NFC (Mode I2C: SEL0=1, SEL1=0)
  nfc.begin();
  uint32_t ver = nfc.getFirmwareVersion();
  if (ver) {
    nfc.SAMConfig();
    hasNfc = true;
  }

  // Init ESP-NOW (Channel 1, tanpa perlu router Wi-Fi)
  WiFi.mode(WIFI_STA);
  esp_wifi_set_channel(ESPNOW_CHANNEL, WIFI_SECOND_CHAN_NONE);
  if (esp_now_init() == ESP_OK) {
    esp_now_register_recv_cb(onEspNowRecv);
    esp_now_peer_info_t peerInfo = {};
    memcpy(peerInfo.peer_addr, broadcastAddr, 6);
    peerInfo.channel = ESPNOW_CHANNEL;
    peerInfo.encrypt = false;
    esp_now_add_peer(&peerInfo);
  }

  clockAnchorMillis = millis();
  Serial.print("BOOT_OK,GATEWAY_ESP32S,NFC=");
  Serial.print(hasNfc ? "OK" : "NONE");
  Serial.print(",RTC=");
  Serial.print(hasRtc ? "OK" : "SOFT");
  Serial.print(",OLED=");
  Serial.println(hasOled ? "OK" : "NONE");

  beepFeedback(true);
  updateOled(
    hasNfc ? "PN532 I2C: READY" : "NO PN532 (BTN MODE)",
    "ESP-NOW CH1: LISTEN",
    "TAP GELANG / USB-C"
  );
}

void loop() {
  handleSerialCommands();

  // 1. Proses paket ESP-NOW yang masuk dari ESP32-C3 SuperMini (POS31)
  if (pendingRx) {
    pendingRx = false;
    if (rxPacket.msgType == 1) {
      String st = String(rxPacket.stationCode);
      String uid = String(rxPacket.tagUid);
      uint64_t ts = rxPacket.timestampMs > 1600000000000ULL ? rxPacket.timestampMs : getNowEpochMs();
      emitPunchToSerial(st, uid, ts);
      beepFeedback(true);
      updateOled("RX ESP-NOW: " + st, "UID: " + uid.substring(0, 10), "FORWARDED -> USB");
    }
  }

  // 2. Baca tap NFC lokal di Pos FINISH (timeout 40ms agar loop tetap responsif)
  if (hasNfc) {
    uint8_t uidBytes[7];
    uint8_t uidLen = 0;
    if (nfc.readPassiveTargetID(PN532_MIFARE_ISO14443A, uidBytes, &uidLen, 40)) {
      String uidHex = "";
      for (uint8_t i = 0; i < uidLen; i++) {
        if (uidBytes[i] < 0x10) uidHex += "0";
        uidHex += String(uidBytes[i], HEX);
      }
      uidHex.toUpperCase();

      if (uidHex != lastUid || (millis() - lastTapMs > 2500)) {
        lastUid = uidHex;
        lastTapMs = millis();
        uint64_t ts = getNowEpochMs();
        emitPunchToSerial(STATION_CODE, uidHex, ts);
        beepFeedback(true);
        updateOled("FINISH TAP OK!", "UID: " + uidHex, "SENT -> /CONSOLE");
      }
    }
  }

  // 3. Tombol fisik GPIO 33 ke GND untuk tes langsung tanpa kartu/PN532
  if (digitalRead(PIN_BTN_TEST) == LOW && (millis() - lastBtnMs > 1500)) {
    lastBtnMs = millis();
    uint64_t ts = getNowEpochMs();
    emitPunchToSerial(STATION_CODE, "04A1B2C308", ts);
    beepFeedback(true);
    updateOled("BTN TEST: FINISH", "BIB #08 SIMULATED", "SENT -> /CONSOLE");
  }
}