import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Copy,
  Cpu,
  Layers,
  Radio,
  Search,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';

type HardwareTab = 'PINOUT' | 'POWER' | 'MECHANICAL' | 'PROTOCOL';
type PinDomain = 'SEMUA' | 'POWER' | 'SPI_NFC' | 'I2C_RTC' | 'IO_USB';

interface PinRow {
  physicalPin: string;
  gpio: string;
  net: string;
  domain: Exclude<PinDomain, 'SEMUA'>;
  target: string;
  note: string;
}

const ESP32_PINOUT: PinRow[] = [
  { physicalPin: 'Pin 2', gpio: '3V3', net: '3V3', domain: 'POWER', target: 'U6 AP2112K-3.3 (600mA)', note: 'Pasang 10uF + 100nF < 2mm dari pin.' },
  { physicalPin: 'Pin 3', gpio: 'EN', net: 'ESP_EN', domain: 'POWER', target: 'R_EN 10k + C_EN 1uF + SW3', note: 'RC delay tau = 10ms untuk Power-On Reset bersih.' },
  { physicalPin: 'Pin 27', gpio: 'IO0', net: 'ESP_BOOT', domain: 'IO_USB', target: '10k Pull-up + SW4 BOOT', note: 'Tahan saat reset untuk masuk mode USB flash.' },
  { physicalPin: 'Pin 13 / 14', gpio: 'IO19 / IO20', net: 'USB_D- / USB_D+', domain: 'IO_USB', target: 'U7 USBLC6-2SC6 -> J1 USB-C', note: 'Native USB-CDC langsung tanpa IC CH340/CP2102.' },
  { physicalPin: 'Pin 39', gpio: 'IO1 (ADC1_CH0)', net: 'ADC_VBAT', domain: 'POWER', target: 'R_BAT1/R_BAT2 (100k/100k) + 100nF', note: 'ADC1 tetap bekerja saat Wi-Fi/ESP-NOW aktif.' },
  { physicalPin: 'Pin 38', gpio: 'IO2 (RTC)', net: 'WAKE_MAG', domain: 'IO_USB', target: 'SW2 Magnetic Reed + 1k + 100nF', note: 'Bangunkan unit dari Deep Sleep via magnet luar IP67.' },
  { physicalPin: 'Pin 4 / 5', gpio: 'IO4 / IO5', net: 'I2C_SDA / I2C_SCL', domain: 'I2C_RTC', target: 'U5 DS3231SN (0x68) & J4 OLED (0x3C)', note: 'Bus 400kHz + 2x pull-up 2.2k ke 3V3.' },
  { physicalPin: 'Pin 6', gpio: 'IO6 (RTC)', net: 'RTC_INT', domain: 'I2C_RTC', target: 'U5 DS3231SN Pin 3 (INT#/SQW)', note: 'Interupsi 1Hz/alarm + 10k pull-up.' },
  { physicalPin: 'Pin 19 / 20 / 21', gpio: 'IO11 / 12 / 13', net: 'SPI_MOSI / SCK / MISO', domain: 'SPI_NFC', target: 'U8 PN532 & U9 W25Q32JV', note: 'Bus SPI2 bersama berkecepatan tinggi.' },
  { physicalPin: 'Pin 18', gpio: 'IO10', net: 'NFC_CS', domain: 'SPI_NFC', target: 'U8 PN532 NSS (+10k pull-up)', note: 'Mode SPI: ikat pin I0=GND, I1=3V3.' },
  { physicalPin: 'Pin 22', gpio: 'IO14', net: 'FLASH_CS', domain: 'SPI_NFC', target: 'U9 W25Q32JV Pin 1 (/CS)', note: 'Wajib pull-up Pin 3 (/WP) dan Pin 7 (/HOLD) ke 3V3.' },
  { physicalPin: 'Pin 17 / 12', gpio: 'IO9 / IO8', net: 'NFC_IRQ / NFC_RSTPD_N', domain: 'SPI_NFC', target: 'U8 PN532 IRQ & RSTPD_N', note: 'Hard power-down < 1uA saat stasiun tidur.' },
  { physicalPin: 'Pin 8', gpio: 'IO15', net: 'BUZZ_PWM', domain: 'IO_USB', target: 'Q3 AO3400A Gate (47R + 10k PD)', note: 'Buzzer 85dB ditenagai V_SYS + flyback 1N5819.' },
  { physicalPin: 'Pin 9 / 10 / 7', gpio: 'IO16 / 17 / 7', net: 'LED_OK / ERR / HB', domain: 'IO_USB', target: 'LED Hijau 150R, Merah 180R, Biru 68R', note: 'IO18 dihindari karena boot glitch; HB dipindah ke IO7.' },
];

const SERIAL_SAMPLE = `PUNCH,01,POS31,04A1B2C301,1797556265000
PUNCH,02,POS31,04A1B2C302,1797556358000
SYNC_OK,POS31,1797556400000,4.08V,94%`;

const CLOUDFLARE_JSON_SAMPLE = `{
  "station_code": "POS31",
  "runner_bib": "01",
  "tag_uid": "04A1B2C301",
  "timestamp_ms": 1797556265000,
  "battery_mv": 4080,
  "dual_stored": true
}`;

export const HardwarePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HardwareTab>('PINOUT');
  const [pinDomain, setPinDomain] = useState<PinDomain>('SEMUA');
  const [pinSearch, setPinSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredPins = useMemo(() => {
    const q = pinSearch.trim().toLowerCase();
    return ESP32_PINOUT.filter((row) => {
      if (pinDomain !== 'SEMUA' && row.domain !== pinDomain) return false;
      if (!q) return true;
      return (
        row.gpio.toLowerCase().includes(q) ||
        row.net.toLowerCase().includes(q) ||
        row.target.toLowerCase().includes(q) ||
        row.note.toLowerCase().includes(q)
      );
    });
  }, [pinDomain, pinSearch]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <main className="bg-canvas pb-20">
      {/* Header Blueprint Brutalist */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10 sm:py-14">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono text-xs font-bold tracking-widest text-brand-text">
                BLUEPRINT REKAYASA REV 2.1 / ZERO-ERROR VERIFIED
              </span>
              <h1 className="mt-2 font-display text-[clamp(2.8rem,7vw,5.4rem)] uppercase leading-[0.9] tracking-tight text-ink">
                HARDWARE IP67 &amp; PCB 2-LAYER
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                Spesifikasi lengkap rangkaian elektronik, pinout aman ESP32-S3-WROOM-1, arsitektur
                Power-Path anti-brownout, struktur mekanik 12 part B-Rep, serta format komunikasi
                USB Serial dan Cloudflare Edge API.
              </p>
            </div>

            <Link
              to="/console"
              className="inline-flex min-h-[48px] shrink-0 items-center gap-3 bg-brand px-6 font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition-transform hover:brightness-110"
            >
              <span>HUBUNGKAN ESP32 DI KONSOL</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* 4 Metrik Kunci Hardware */}
          <div className="mt-8 grid grid-cols-2 border border-line bg-canvas sm:grid-cols-4">
            <div className="border-b border-r border-line p-4 sm:border-b-0">
              <span className="font-mono text-[11px] text-muted">ENCLOSURE IP67</span>
              <div className="mt-1 font-display text-2xl text-ink tabular-nums sm:text-3xl">
                120×80×45 MM
              </div>
              <span className="font-mono text-[10px] text-muted">PETG/ASA + TPU 95A</span>
            </div>
            <div className="border-b border-line p-4 sm:border-b-0 sm:border-r">
              <span className="font-mono text-[11px] text-muted">PCB 2-LAYER FR4</span>
              <div className="mt-1 font-display text-2xl text-ok tabular-nums sm:text-3xl">
                0 DRC ERROR
              </div>
              <span className="font-mono text-[10px] text-muted">92×58MM + TAB USB-C</span>
            </div>
            <div className="border-r border-line p-4">
              <span className="font-mono text-[11px] text-muted">LDO REGULATOR</span>
              <div className="mt-1 font-display text-2xl text-ink tabular-nums sm:text-3xl">
                600 MA MAX
              </div>
              <span className="font-mono text-[10px] text-muted">AP2112K-3.3 (55uA Iq)</span>
            </div>
            <div className="p-4">
              <span className="font-mono text-[11px] text-muted">ESTIMASI SIAGA</span>
              <div className="mt-1 font-display text-2xl text-brand-text tabular-nums sm:text-3xl">
                ~44 HARI
              </div>
              <span className="font-mono text-[10px] text-muted">18650 3000MAH @ 2% DUTY</span>
            </div>
          </div>
        </div>
      </section>

      {/* Bar Tab Navigasi Teknis */}
      <div className="border-b border-line bg-canvas">
        <div
          role="tablist"
          aria-label="Bagian spesifikasi hardware"
          className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-line sm:grid-cols-4 sm:divide-y-0"
        >
          {(
            [
              { id: 'PINOUT', label: '01 / PINOUT ESP32-S3', icon: Cpu },
              { id: 'POWER', label: '02 / POWER & BMS', icon: Zap },
              { id: 'MECHANICAL', label: '03 / MEKANIK IP67', icon: Layers },
              { id: 'PROTOCOL', label: '04 / PROTOKOL & API', icon: Terminal },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[52px] items-center justify-center gap-2 px-4 font-mono text-xs font-bold tracking-wider transition-colors ${
                  active
                    ? 'bg-brand text-[#0B0B0D]'
                    : 'bg-canvas text-ink hover:bg-elevated'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Konten Tab */}
      <section className="mx-auto max-w-[1440px] px-6 pt-8 sm:px-10">
        {/* TAB 01: PINOUT ESP32-S3 */}
        {activeTab === 'PINOUT' && (
          <div>
            <div className="flex flex-col justify-between gap-4 border border-line bg-surface p-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2">
                {(['SEMUA', 'POWER', 'SPI_NFC', 'I2C_RTC', 'IO_USB'] as PinDomain[]).map((dom) => (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => setPinDomain(dom)}
                    className={`min-h-[38px] border px-3 font-mono text-[11px] font-bold transition-colors ${
                      pinDomain === dom
                        ? 'border-ink bg-ink text-canvas'
                        : 'border-line bg-canvas text-ink hover:border-ink'
                    }`}
                  >
                    {dom.replace('_', ' / ')}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <label htmlFor="pinout-search" className="sr-only">
                  Cari pin GPIO atau net
                </label>
                <input
                  id="pinout-search"
                  type="text"
                  value={pinSearch}
                  onChange={(e) => setPinSearch(e.target.value)}
                  placeholder="Cari GPIO, PN532, I2C..."
                  className="min-h-[40px] w-full border border-line-strong bg-canvas pl-9 pr-3 font-mono text-xs text-ink placeholder:text-muted"
                />
              </div>
            </div>

            <div className="mt-4 border border-line bg-elevated px-4 py-3 font-mono text-xs text-ink">
              <strong className="text-brand-text">SAFE STRAPPING CHECK:</strong> Pin IO3, IO18
              (boot glitch), IO45, IO46, dan IO26-IO32 (flash internal) sengaja tidak digunakan
              agar ESP32-S3 selalu boot stabil di lapangan.
            </div>

            <div className="mt-4 overflow-x-auto border border-line bg-surface">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line bg-elevated font-mono text-[11px] uppercase text-muted">
                    <th className="px-4 py-3">Pin Fisik</th>
                    <th className="px-4 py-3">GPIO / Fungsi</th>
                    <th className="px-4 py-3">Nama Net</th>
                    <th className="px-4 py-3">Terhubung ke</th>
                    <th className="px-4 py-3">Catatan Rekayasa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-sm">
                  {filteredPins.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center font-mono text-xs text-muted">
                        Tidak ada pin yang cocok dengan pencarian &quot;{pinSearch}&quot;.
                      </td>
                    </tr>
                  ) : (
                    filteredPins.map((row) => (
                      <tr key={row.net} className="hover:bg-elevated/60">
                        <td className="px-4 py-3 font-mono text-xs text-muted tabular-nums">
                          {row.physicalPin}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-ink">
                          {row.gpio}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-brand-text">
                          {row.net}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-ink">{row.target}</td>
                        <td className="px-4 py-3 text-xs text-muted">{row.note}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 02: POWER & BMS */}
        {activeTab === 'POWER' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="border border-line bg-surface p-6 lg:col-span-7">
              <h2 className="font-display text-3xl uppercase text-ink">
                ARSITEKTUR POWER-PATH &amp; ANTI-BROWNOUT
              </h2>
              <p className="mt-2 text-sm text-muted">
                Sistem memisahkan jalur suplai USB-C dan pengisian baterai 18650 agar TP4056
                tetap mendeteksi arus terminasi secara akurat tanpa overcharge.
              </p>

              <div className="mt-6 space-y-3 font-mono text-xs">
                <div className="border border-line bg-elevated p-4">
                  <div className="font-bold text-brand-text">1. INPUT USB-C 16-PIN + ESD</div>
                  <p className="mt-1 text-ink">
                    Dua resistor pull-down terpisah R1 = 5.1k (CC1) dan R2 = 5.1k (CC2) menjamin
                    adaptor PD mengeluarkan 5V. Jalur data D+/D- diproteksi USBLC6-2SC6 (±15kV).
                  </p>
                </div>
                <div className="border border-line bg-elevated p-4">
                  <div className="font-bold text-brand-text">2. CHARGER TP4056 + BMS DW01A/FS8205A</div>
                  <p className="mt-1 text-ink">
                    R_PROG = 2.0k 1% membatasi arus charge 600 mA (disipasi terburuk 1.02 W, aman
                    di casing tertutup IP67). BMS melindungi dari over-discharge 2.4V dan short.
                  </p>
                </div>
                <div className="border border-line bg-elevated p-4">
                  <div className="font-bold text-brand-text">3. LOAD SHARING (Q1 AO3401A + D1 SS34)</div>
                  <p className="mt-1 text-ink">
                    Saat USB-C dicolok, V_SYS_PRE = 4.65V dan Q1 mati (Vgs = +0.35V) sehingga
                    beban sistem tidak mengganggu pengisian baterai. Saat USB dicabut, Q1 aktif
                    penuh dengan drop hanya 30.3 mV.
                  </p>
                </div>
                <div className="border border-line bg-elevated p-4">
                  <div className="font-bold text-brand-text">4. REGULATOR AP2112K-3.3 + BULK 47uF</div>
                  <p className="mt-1 text-ink">
                    Rel 3.3V menopang puncak 547 mA (di bawah batas 600 mA). Buzzer 85 dB
                    ditenagai langsung dari rel V_SYS agar lonjakan induktif tidak mereset MCU.
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-line bg-surface p-6 lg:col-span-5">
              <h2 className="font-display text-3xl uppercase text-ink">BUDGET ARUS REL 3.3V</h2>
              <div className="mt-6 space-y-4 font-mono text-xs tabular-nums">
                {[
                  { label: 'PUNCH NORMAL (MCU + PN532 + OLED + FLASH)', val: 287, max: 600 },
                  { label: 'SYNC ESP-NOW (WIFI TX + OLED + RTC)', val: 399, max: 600 },
                  { label: 'PUNCAK SIMULTAN EKSTREM (ALL ON)', val: 547, max: 600 },
                ].map((item) => {
                  const pct = Math.round((item.val / item.max) * 100);
                  return (
                    <div key={item.label}>
                      <div className="flex justify-between">
                        <span className="text-muted">{item.label}</span>
                        <span className="font-bold text-ink">{item.val} / 600 mA</span>
                      </div>
                      <div className="mt-1.5 h-3 w-full border border-line bg-canvas">
                        <div
                          className={`h-full ${pct > 85 ? 'bg-brand' : 'bg-ok'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 border-t border-line pt-5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-ok">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>FIRST POWER-UP CHECKLIST (TEST POINTS)</span>
                </div>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs text-muted">
                  <li>Ukur kontinuitas TP_GND terhadap TP_VBUS, TP_VSYS, dan TP_3V3 (nol short).</li>
                  <li>Colok USB-C tanpa baterai: pastikan TP_VSYS = 4.65V dan TP_3V3 = 3.30V.</li>
                  <li>Pastikan port COM/USB ESP32-S3 terdeteksi sebelum menyambung JST-PH 18650.</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* TAB 03: MEKANIK IP67 & Z-STACKUP */}
        {activeTab === 'MECHANICAL' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="border border-line bg-surface p-6 lg:col-span-7">
              <h2 className="font-display text-3xl uppercase text-ink">
                Z-STACKUP VERTIKAL CASING IP67 (45.0 MM)
              </h2>
              <p className="mt-2 text-sm text-muted">
                Seluruh 12 komponen B-Rep Fusion 360 diverifikasi nol tabrakan. Antena koil NFC
                diletakkan di plafon tutup (jarak 1.6 mm ke gelang) dan digeser lateral 6 mm dari
                sel 18650 untuk menghilangkan rugi arus Eddy.
              </p>

              {/* Diagram Z-Stackup Interaktif */}
              <div className="mt-6 space-y-2 font-mono text-xs tabular-nums">
                {[
                  { z: 'Z = 42.4 .. 45.0 mm', name: 'Tutup Atas ABS/PETG + Cekungan TAP/PUNCH (Tebal RF 1.6mm)', tone: 'bg-brand text-[#0B0B0D]' },
                  { z: 'Z = 41.0 .. 42.4 mm', name: 'Sub-PCB Antena Koil 13.56MHz (38×38×1.0mm, 4 Lilitan)', tone: 'bg-elevated text-ink border border-brand' },
                  { z: 'Z = 36.5 .. 39.9 mm', name: 'Modul OLED 0.96" SSD1306 di Atas Header Riser 4-Pin (11.4mm)', tone: 'bg-elevated text-ink border border-line' },
                  { z: 'Z = 29.1 .. 31.1 mm', name: 'Alur Gasket Silikon IP67 (2.2×2.0mm) + Lidah Tekan 1.2mm', tone: 'bg-surface text-danger border border-danger' },
                  { z: 'Z = 23.5 .. 25.1 mm', name: 'Main Custom PCB 2-Layer (92×58×1.6mm) + Tab USB-C Flush', tone: 'bg-elevated text-ok border border-ok' },
                  { z: 'Z = 2.6 .. 22.8 mm', name: 'Holder & Sel Li-Ion 18650 3000mAh (Air Gap 0.7mm di bawah PCB)', tone: 'bg-canvas text-ink border border-line' },
                  { z: 'Z = 0.0 .. 2.6 mm', name: 'Lantai Base Casing + 4× Bos M3 (OD 7.2mm) & 4× Standoff M2.5', tone: 'bg-brand/20 text-ink border border-line' },
                ].map((layer) => (
                  <div
                    key={layer.z}
                    className={`flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center ${layer.tone}`}
                  >
                    <span className="font-bold">{layer.z}</span>
                    <span>{layer.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-line bg-surface p-6 lg:col-span-5">
              <h2 className="font-display text-3xl uppercase text-ink">
                STRATEGI PROTOTIPE GRAND FINAL (6 HARI)
              </h2>
              <p className="mt-2 text-sm text-muted">
                Untuk tenggat singkat antara pengumuman finalis hingga Grand Final FTI UII, demo
                fisik menggunakan 1-2 unit prototipe modul jadi dalam casing 3D print PETG rapi.
              </p>

              <div className="mt-5 divide-y divide-line border border-line font-mono text-xs tabular-nums">
                {[
                  ['ESP32-S3 / C3 DevKit (2x)', 'Rp 130.000'],
                  ['Modul PN532 NFC V3 (2x)', 'Rp 110.000'],
                  ['OLED 0.96" I2C + DS3231 RTC', 'Rp 60.000'],
                  ['Buzzer, LED, Perfboard, JST-PH', 'Rp 45.000'],
                  ['18650 + Holder + Modul TP4056', 'Rp 45.000'],
                  ['Gelang / Tag NFC NTAG215 (5x)', 'Rp 60.000'],
                  ['Cetak 3D Casing PETG Lokal', 'Rp 120.000'],
                ].map(([item, price]) => (
                  <div key={item} className="flex justify-between px-4 py-2.5">
                    <span className="text-muted">{item}</span>
                    <span className="font-bold text-ink">{price}</span>
                  </div>
                ))}
                <div className="flex justify-between bg-elevated px-4 py-3 font-bold">
                  <span className="text-ink">TOTAL PROTOTIPE DEMO</span>
                  <span className="text-brand-text">Rp 570.000</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 04: PROTOKOL SERIAL & CLOUDFLARE API */}
        {activeTab === 'PROTOCOL' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-brand-text">
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                  <span>JALUR 1: USB-C WEB SERIAL (115200 BAUD, OFFLINE)</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('serial', SERIAL_SAMPLE)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-line-strong px-3 font-mono text-[11px] font-bold text-ink hover:border-brand"
                >
                  {copiedId === 'serial' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                      <span>TERSALIN</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>SALIN</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-sm text-muted">
                Setiap kali gelang NFC ditempelkan ke modul PN532, ESP32 mencetak 1 baris CSV lewat
                USB Serial. Halaman /console membaca baris ini secara langsung tanpa butuh
                internet.
              </p>
              <pre className="mt-4 overflow-x-auto border border-line bg-[#0B0B0D] p-4 font-mono text-xs leading-relaxed text-[#22C55E]">
                {SERIAL_SAMPLE}
              </pre>
            </div>

            <div className="border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-brand-text">
                  <Radio className="h-4 w-4" aria-hidden="true" />
                  <span>JALUR 2: POST /api/esp32/ingest (CLOUDFLARE -&gt; SUPABASE)</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('json', CLOUDFLARE_JSON_SAMPLE)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-line-strong px-3 font-mono text-[11px] font-bold text-ink hover:border-brand"
                >
                  {copiedId === 'json' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                      <span>TERSALIN</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>SALIN</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-sm text-muted">
                Saat tersambung ke hotspot HP/Wi-Fi, ESP32 mengirim payload JSON berikut dengan
                header <code className="font-mono text-ink">X-ORIVEX-KEY</code> ke Cloudflare Pages
                Function untuk disimpan ke Supabase Realtime.
              </p>
              <pre className="mt-4 overflow-x-auto border border-line bg-[#0B0B0D] p-4 font-mono text-xs leading-relaxed text-[#F4F4F0]">
                {CLOUDFLARE_JSON_SAMPLE}
              </pre>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};