/*
 * ORIVEX FIELD CONTROL STATION (POS 31) — ESP32-C3 SuperMini
 * Pengaturan Wajib Arduino IDE:
 *   - Board: "ESP32C3 Dev Module"
 *   - USB CDC On Boot: "Enabled"
 * Pinout Bebas Strapping (Aman saat boot!):
 *   - I2C (PN532 + OLED + DS3231): SDA = GPIO 6, SCL = GPIO 7
 *   - Buzzer = GPIO 3 | LED OK = GPIO 1 | LED ERR = GPIO 2 | Tombol Tes = GPIO 10 (ke GND)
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

// ===================== KONFIGURASI PIN ESP32-C3 SUPERMINI =====================
#define PIN_SDA      6
#define PIN_SCL      7
#define PIN_BUZZER   3
#define PIN_LED_OK   1
#define PIN_LED_ERR  2
#define PIN_LED_ONBOARD 8 // LED biru bawaan papan C3 SuperMini (active LOW)
#define PIN_BTN_TEST 10   // Tombol tes fisik ke GND

#define STATION_CODE "POS31"
#define ESPNOW_CHANNEL 1

typedef struct __attribute__((packed)) {
  uint8_t  msgType;         // 1 = PUNCH, 2 = SYNC jam
  char     stationCode[8];
  char     tagUid[20];
  uint64_t timestampMs;
  uint16_t batteryMv;
} OrivexPacket;

Adafruit_PN532 nfc(-1, -1);
Adafruit_SSD1306 display(128, 64, &Wire, -1);
RTC_DS3231 rtc;

bool hasNfc = false;
bool hasOled = false;
bool hasRtc = false;

uint64_t clockAnchorEpochMs = 1797559080000ULL;
uint32_t clockAnchorMillis  = 0;

uint8_t broadcastAddr[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
volatile bool pendingSync = false;
uint64_t syncedEpochMs = 0;

String lastUid = "";
uint32_t lastTapMs = 0;
uint32_t lastBtnMs = 0;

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
  digitalWrite(PIN_LED_ONBOARD, LOW);
  digitalWrite(ok ? PIN_LED_OK : PIN_LED_ERR, HIGH);
  tone(PIN_BUZZER, ok ? 2700 : 880, ok ? 90 : 200);
  delay(ok ? 110 : 220);
  noTone(PIN_BUZZER);
  digitalWrite(ok ? PIN_LED_OK : PIN_LED_ERR, LOW);
  digitalWrite(PIN_LED_ONBOARD, HIGH);
}

void updateOled(const String& l1, const String& l2, const String& l3) {
  if (!hasOled) return;
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("ORIVEX NODE: POS 31");
  display.drawLine(0, 11, 127, 11, SSD1306_WHITE);
  display.setCursor(0, 18); display.println(l1);
  display.setCursor(0, 34); display.println(l2);
  display.setCursor(0, 50); display.println(l3);
  display.display();
}

// Callback terima paket SYNC jam dari NodeMCU ESP-32S Gateway
#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
void onEspNowRecv(const esp_now_recv_info_t* info, const uint8_t* data, int len) {
  (void)info;
#else
void onEspNowRecv(const uint8_t* mac, const uint8_t* data, int len) {
  (void)mac;
#endif
  if (len == (int)sizeof(OrivexPacket)) {
    OrivexPacket pkt;
    memcpy(&pkt, data, sizeof(OrivexPacket));
    if (pkt.msgType == 2 && pkt.timestampMs > 1600000000000ULL) {
      syncedEpochMs = pkt.timestampMs;
      pendingSync = true;
    }
  }
}

void sendPunchPacket(const String& uidHex) {
  uint64_t ts = getNowEpochMs();

  OrivexPacket pkt;
  memset(&pkt, 0, sizeof(pkt));
  pkt.msgType = 1;
  strncpy(pkt.stationCode, STATION_CODE, sizeof(pkt.stationCode) - 1);
  strncpy(pkt.tagUid, uidHex.c_str(), sizeof(pkt.tagUid) - 1);
  pkt.timestampMs = ts;
  pkt.batteryMv = 4080;

  // 1. Kirim nirkabel ke NodeMCU ESP-32S Gateway via ESP-NOW
  esp_now_send(broadcastAddr, (uint8_t*)&pkt, sizeof(pkt));

  // 2. Cetak juga ke USB Serial (jika C3 dicolok langsung ke laptop untuk debugging)
  Serial.print("PUNCH,AUTO,");
  Serial.print(STATION_CODE);
  Serial.print(",");
  Serial.print(uidHex);
  Serial.print(",");
  Serial.println((unsigned long long)ts);

  beepFeedback(true);
  updateOled("POS31 TAP OK!", "UID: " + uidHex, "ESP-NOW SENT -> GW");
}

void setup() {
  Serial.begin(115200);
  delay(600);

  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_LED_OK, OUTPUT);
  pinMode(PIN_LED_ERR, OUTPUT);
  pinMode(PIN_LED_ONBOARD, OUTPUT);
  digitalWrite(PIN_LED_ONBOARD, HIGH); // Active LOW -> matikan dulu
  pinMode(PIN_BTN_TEST, INPUT_PULLUP);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(400000);

  hasOled = display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  if (hasOled) updateOled("BOOTING...", "ESP32-C3 SuperMini", "INIT ESP-NOW");

  hasRtc = rtc.begin();
  if (hasRtc && rtc.lostPower()) {
    rtc.adjust(DateTime(2026, 12, 18, 8, 58, 0));
  }

  nfc.begin();
  uint32_t ver = nfc.getFirmwareVersion();
  if (ver) {
    nfc.SAMConfig();
    hasNfc = true;
  }

  // Init Wi-Fi STA + Optimasi daya TX antena keramik C3 SuperMini
  WiFi.mode(WIFI_STA);
  WiFi.setTxPower(WIFI_POWER_8_5dBm);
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
  Serial.print("BOOT_OK,NODE_C3_POS31,NFC=");
  Serial.println(hasNfc ? "OK" : "NONE");

  beepFeedback(true);
  updateOled(
    hasNfc ? "PN532 I2C: READY" : "NO PN532 (BTN MODE)",
    "ESP-NOW CH1: TX/RX",
    "SIAP TAP GELANG"
  );
}

void loop() {
  // 1. Terapkan sinkronisasi jam dari NodeMCU Gateway bila diterima
  if (pendingSync) {
    pendingSync = false;
    setClockEpochMs(syncedEpochMs);
    beepFeedback(true);
    updateOled("ESP-NOW SYNC OK!", "RTC TERKALIBRASI", "POS 31 SIAP");
    Serial.print("SYNC_OK,POS31,");
    Serial.print((unsigned long long)syncedEpochMs);
    Serial.println(",4.08V,94%");
  }

  // 2. Baca tap gelang RFID pada modul PN532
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
        sendPunchPacket(uidHex);
      }
    }
  }

  // 3. Tombol fisik GPIO 10 ke GND untuk uji coba nirkabel ESP-NOW tanpa PN532
  if (digitalRead(PIN_BTN_TEST) == LOW && (millis() - lastBtnMs > 1500)) {
    lastBtnMs = millis();
    sendPunchPacket("04A1B2C308");
  }
}