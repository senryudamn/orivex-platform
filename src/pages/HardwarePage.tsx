import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Box,
  Cpu,
  Layers,
  Radio,
  Search,
  Terminal,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import DecryptedText from '../components/reactbits/DecryptedText';
import CountUp from '../components/reactbits/CountUp';
import TextType from '../components/reactbits/TextType';
import TechText from '../components/reactbits/TechText';
import SplitFlapText from '../components/reactbits/SplitFlapText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import ElectricBorder from '../components/reactbits/ElectricBorder';
import Crosshair from '../components/reactbits/Crosshair';
import Topography from '../components/reactbits/Topography';
import PixelTransition from '../components/reactbits/PixelTransition';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import AnimatedList, { type AnimatedListItem } from '../components/reactbits/AnimatedList';
import Counter from '../components/reactbits/Counter';
import ModelViewer from '../components/reactbits/ModelViewer';
import RubberSegment, { type RubberSegmentItem } from '../components/reactbits/RubberSegment';
import SpringCheck from '../components/reactbits/SpringCheck';
import StatusMark, { type StatusMarkStatus } from '../components/reactbits/StatusMark';
import CallChip, { type CallChipStatus } from '../components/reactbits/CallChip';
import SloshGauge from '../components/reactbits/SloshGauge';
import WarmTooltip, { WarmTooltipGroup } from '../components/reactbits/WarmTooltip';
import Magnet from '../components/reactbits/Magnet';

type HardwareTab = 'PINOUT' | 'POWER' | 'MECHANICAL' | 'PROTOCOL';
type PinDomain = 'SEMUA' | 'POWER' | 'SPI_NFC' | 'I2C_RTC' | 'IO_USB';
type PowerModeId = 'SLEEP' | 'PUNCH' | 'ESPNOW' | 'PEAK';
type CadInspectorMode = 'XRAY_2D' | 'CAD_3D';

interface PinRow {
  physicalPin: string;
  gpio: string;
  net: string;
  domain: Exclude<PinDomain, 'SEMUA'>;
  target: string;
  note: string;
}

interface PowerProfile {
  id: PowerModeId;
  shortLabel: string;
  label: string;
  currentMa: number;
  detail: string;
}

interface ZLayerItem {
  id: string;
  z: string;
  thickness: string;
  name: string;
  spec: string;
  badgeTone: string;
}

const PIN_DOMAIN_ITEMS: RubberSegmentItem[] = [
  { value: 'SEMUA', label: 'SEMUA' },
  { value: 'POWER', label: 'POWER' },
  { value: 'SPI_NFC', label: 'SPI / NFC' },
  { value: 'I2C_RTC', label: 'I2C / RTC' },
  { value: 'IO_USB', label: 'IO / USB' },
];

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

const POWER_PROFILES: PowerProfile[] = [
  {
    id: 'SLEEP',
    shortLabel: 'SIAGA',
    label: 'DEEP SLEEP (RTC + REED WAKE)',
    currentMa: 4,
    detail: 'PN532 hard power-down (<1uA), OLED mati, hanya DS3231 + LDO Iq 55uA aktif.',
  },
  {
    id: 'PUNCH',
    shortLabel: 'PUNCH',
    label: 'PUNCH NORMAL (MCU + PN532 + OLED + FLASH)',
    currentMa: 287,
    detail: 'Pembacaan gelang 13,56 MHz <50 ms dengan simpan ganda NTAG215 & W25Q32JV.',
  },
  {
    id: 'ESPNOW',
    shortLabel: 'ESP-NOW',
    label: 'SYNC ESP-NOW (WIFI TX + OLED + RTC)',
    currentMa: 399,
    detail: 'Transmisi paket sinkronisasi waktu antarpos offline tanpa router seluler.',
  },
  {
    id: 'PEAK',
    shortLabel: 'PEAK',
    label: 'PUNCAK SIMULTAN EKSTREM (ALL ON)',
    currentMa: 547,
    detail: 'Beban terburuk seluruh rel 3.3V tetap aman di bawah batas 600 mA AP2112K-3.3.',
  },
];

const POWER_UP_CHECKS = [
  'Ukur kontinuitas TP_GND terhadap TP_VBUS, TP_VSYS, dan TP_3V3 (nol short).',
  'Colok USB-C tanpa baterai: pastikan TP_VSYS = 4.65V dan TP_3V3 = 3.30V.',
  'Pastikan port COM/USB ESP32-S3 terdeteksi sebelum menyambung JST-PH 18650.',
];

const Z_STACKUP_LAYERS: ZLayerItem[] = [
  {
    id: 'z-top',
    z: 'Z = 42.4 .. 45.0 mm',
    thickness: '2.6 mm',
    name: 'Tutup Atas ABS/PETG + Cekungan TAP/PUNCH',
    spec: 'Ketebalan jendela RF dipangkas presisi ke 1.6 mm agar jangkauan baca 13,56 MHz tetap optimal.',
    badgeTone: 'border-brand text-brand-text bg-brand/10',
  },
  {
    id: 'z-antenna',
    z: 'Z = 41.0 .. 42.4 mm',
    thickness: '1.4 mm',
    name: 'Sub-PCB Antena Koil 13.56 MHz (38×38×1.0 mm)',
    spec: '4 lilitan tembaga terpisah dari papan utama dan digeser 6 mm lateral dari sel 18650 untuk mencegah rugi Eddy.',
    badgeTone: 'border-brand text-brand-text bg-elevated',
  },
  {
    id: 'z-oled',
    z: 'Z = 36.5 .. 39.9 mm',
    thickness: '3.4 mm',
    name: 'Modul OLED 0.96" SSD1306 di Atas Header Riser 4-Pin',
    spec: 'Tinggi header 11.4 mm menempatkan kaca OLED rata dengan jendela akrilik pelindung tutup atas.',
    badgeTone: 'border-line-strong text-ink bg-elevated',
  },
  {
    id: 'z-gasket',
    z: 'Z = 29.1 .. 31.1 mm',
    thickness: '2.0 mm',
    name: 'Alur Gasket Silikon IP67 (2.2×2.0 mm) + Lidah Tekan',
    spec: 'Kompresi gasket 25% oleh lidah tekan 1.2 mm mengunci casing rapat terhadap semprotan hujan & rendaman.',
    badgeTone: 'border-danger text-danger bg-danger/10',
  },
  {
    id: 'z-pcb',
    z: 'Z = 23.5 .. 25.1 mm',
    thickness: '1.6 mm',
    name: 'Main Custom PCB 2-Layer (92×58×1.6 mm) + Tab USB-C',
    spec: 'FR4 2-layer 0 DRC Error dengan ground plane kontinu dan tab konektor USB-C sejajar dinding samping.',
    badgeTone: 'border-ok text-ok bg-ok/10',
  },
  {
    id: 'z-batt',
    z: 'Z = 2.6 .. 22.8 mm',
    thickness: '20.2 mm',
    name: 'Holder & Sel Li-Ion 18650 3000 mAh (Air Gap 0.7 mm)',
    spec: 'Menjaga jarak bebas 0.7 mm terhadap solderan bawah PCB untuk isolasi termal & mekanik saat jatuh.',
    badgeTone: 'border-line-strong text-ink bg-canvas',
  },
  {
    id: 'z-base',
    z: 'Z = 0.0 .. 2.6 mm',
    thickness: '2.6 mm',
    name: 'Lantai Base Casing + 4× Bos M3 & 4× Standoff M2.5',
    spec: 'Insert kuningan M3 (OD 7.2 mm) di 4 sudut luar dan 4 standoff M2.5 penopang PCB utama.',
    badgeTone: 'border-brand/50 text-ink bg-brand/10',
  },
];

const BOM_ITEMS: Array<[string, number]> = [
  ['ESP32-S3 / C3 DevKit (2x)', 130000],
  ['Modul PN532 NFC V3 (2x)', 110000],
  ['OLED 0.96" I2C + DS3231 RTC', 60000],
  ['Buzzer, LED, Perfboard, JST-PH', 45000],
  ['18650 + Holder + Modul TP4056', 45000],
  ['Gelang / Tag NFC NTAG215 (5x)', 60000],
  ['Cetak 3D Casing PETG Lokal', 120000],
];

const SERIAL_LINES = [
  'PUNCH,01,POS31,04A1B2C301,1797556265000',
  'PUNCH,02,POS31,04A1B2C302,1797556358000',
  'SYNC_OK,POS31,1797556400000,4.08V,94%',
];

const SERIAL_SAMPLE = SERIAL_LINES.join('\n');

const CLOUDFLARE_JSON_SAMPLE = `{
  "station_code": "POS31",
  "runner_bib": "01",
  "tag_uid": "04A1B2C301",
  "timestamp_ms": 1797556265000,
  "battery_mv": 4080,
  "dual_stored": true
}`;

const TELEMETRY_FLAP_WORDS = ['REV 2.1 READY', '0 DRC ERRORS', 'IP67 SEALED', 'ESP-NOW SYNC'];

const FORMAT_IDR_NUM = new Intl.NumberFormat('id-ID');

export const HardwarePage: React.FC = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const signalHex = isLight ? '#ff4500' : '#ff551a';
  const okHex = isLight ? '#15803d' : '#22c55e';

  const cadScopeRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const drcTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [activeTab, setActiveTab] = useState<HardwareTab>('PINOUT');
  const [pinDomain, setPinDomain] = useState<PinDomain>('SEMUA');
  const [pinSearch, setPinSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // State interaktif Kategori 3 & 4
  const [powerMode, setPowerMode] = useState<PowerModeId>('PUNCH');
  const [batteryPct, setBatteryPct] = useState<number>(94);
  const [powerChecks, setPowerChecks] = useState<boolean[]>([false, false, false]);
  const [drcStatus, setDrcStatus] = useState<CallChipStatus>('done');
  const [syncChipStatus, setSyncChipStatus] = useState<CallChipStatus>('done');
  const [selectedLayerIndex, setSelectedLayerIndex] = useState<number>(0);
  const [bomMultiplier, setBomMultiplier] = useState<number>(1);
  const [cadViewMode, setCadViewMode] = useState<CadInspectorMode>('XRAY_2D');
  const [localModelUrl, setLocalModelUrl] = useState<string>('');
  const [localModelName, setLocalModelName] = useState<string>('');

  useEffect(() => {
    return () => {
      clearTimeout(drcTimerRef.current);
      clearTimeout(syncTimerRef.current);
      if (localModelUrl.startsWith('blob:')) {
        URL.revokeObjectURL(localModelUrl);
      }
    };
  }, [localModelUrl]);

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

  const zStackupItems: AnimatedListItem[] = useMemo(
    () =>
      Z_STACKUP_LAYERS.map((layer) => ({
        id: layer.id,
        title: layer.name,
        description: layer.z,
        meta: layer.thickness,
      })),
    []
  );

  const activePowerProfile =
    POWER_PROFILES.find((p) => p.id === powerMode) ?? POWER_PROFILES[1];
  const railLoadPct = Math.max(1, Math.round((activePowerProfile.currentMa / 600) * 100));
  const batteryVoltage = (3.3 + (batteryPct / 100) * 0.9).toFixed(2);
  const estimatedStandbyDays = Math.round((batteryPct / 94) * 44);

  const checkedCount = powerChecks.filter(Boolean).length;
  const checklistStatus: StatusMarkStatus =
    checkedCount === 0
      ? 'pending'
      : checkedCount === POWER_UP_CHECKS.length
        ? 'done'
        : 'running';

  const activeZLayer = Z_STACKUP_LAYERS[selectedLayerIndex] ?? Z_STACKUP_LAYERS[0];
  const baseBomTotal = useMemo(
    () => BOM_ITEMS.reduce((acc, [, price]) => acc + price, 0),
    []
  );
  const totalBomCost = baseBomTotal * bomMultiplier;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const triggerDrcCheck = () => {
    if (drcStatus === 'running') return;
    setDrcStatus('running');
    clearTimeout(drcTimerRef.current);
    drcTimerRef.current = setTimeout(() => setDrcStatus('done'), 950);
  };

  const triggerSyncPulse = () => {
    if (syncChipStatus === 'running') return;
    setSyncChipStatus('running');
    clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => setSyncChipStatus('done'), 900);
  };

  const handleModelFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (localModelUrl.startsWith('blob:')) {
      URL.revokeObjectURL(localModelUrl);
    }
    const blobUrl = URL.createObjectURL(file);
    setLocalModelUrl(blobUrl);
    setLocalModelName(file.name);
    setCadViewMode('CAD_3D');
    event.target.value = '';
  };

  const handleClearModel = () => {
    if (localModelUrl.startsWith('blob:')) {
      URL.revokeObjectURL(localModelUrl);
    }
    setLocalModelUrl('');
    setLocalModelName('');
  };

  return (
    <main className="bg-canvas pb-20">
      {/* Lingkup CAD Crosshair: Hero Section + Bar Tab Navigasi */}
      <div ref={cadScopeRef} className="relative">
        <Crosshair
          containerRef={cadScopeRef}
          color={signalHex}
          targetEffect="lock"
          targetSelector="a, button, [data-crosshair-target]"
          thickness={1}
          opacity={isLight ? 0.58 : 0.72}
          smoothing={0.25}
          showCoordinates
          lineStyle="solid"
          gap={8}
          fade={0.35}
          clickPulse
          hideCursor={false}
        />

        {/* Header Blueprint Brutalist + Latar Topography Kontur Halus */}
        <section className="relative overflow-hidden border-b border-line bg-surface">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            <Topography
              color={isLight ? '#d93800' : '#ff551a'}
              lightMode={isLight}
              lineCount={20}
              lineWidth={1.1}
              elevation={0.85}
              foreground={0.2}
              tilt={34}
              speed={0.16}
              direction="forward"
              glow={isLight ? 0.14 : 0.32}
              depthOfField={0.35}
              fog={0.45}
              hoverEffect="lift"
              clickEffect="pulse"
              majorLines
              scale={1.1}
              detail={0.3}
              morph={0.12}
              brightness={isLight ? 0.9 : 1.0}
              markers="plus"
              glitch={0}
              opacity={isLight ? 0.18 : 0.24}
              mouseInteraction
              mouseRadius={1}
              mouseStrength={0.45}
              trail={0.25}
              parallax={0.35}
              intro
            />
          </div>

          <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-10 sm:px-10 sm:py-14">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="min-w-0 flex-1">
                <div className="font-mono text-xs font-bold tracking-widest text-brand-text">
                  <DecryptedText
                    text="BLUEPRINT REKAYASA REV 2.1 / ZERO-ERROR VERIFIED"
                    animateOn="inViewHover"
                    effect="scramble"
                    sequential
                    revealDirection="start"
                    speed={34}
                    maxIterations={8}
                    hoverRadius={90}
                    scrambleColor="var(--accent-orange)"
                    characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/.-"
                  />
                </div>

                <h1 className="sr-only">HARDWARE IP67 &amp; PCB 2-LAYER</h1>
                <div className="mt-2 h-[64px] w-full max-w-[820px] sm:h-[92px] lg:h-[112px]">
                  <TechText
                    text="HARDWARE IP67 & PCB 2-LAYER"
                    fontFamily='"Anton", Impact, sans-serif'
                    fontWeight={400}
                    fontSize={92}
                    letterSpacing={-0.015}
                    align="left"
                    color="var(--text-primary)"
                    accentColor="var(--accent-orange)"
                    reveal="letter"
                    lineStyle="dashed"
                    dashLength={4}
                    dashGap={2}
                    strokeWidth={1.5}
                    specks={12}
                    intro="metrics"
                    introDuration={1.6}
                    guides
                    selection
                    labels
                    clickKick
                    draggable
                    sweep
                    speed={0.85}
                  />
                </div>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                  Spesifikasi lengkap rangkaian elektronik, pinout aman ESP32-S3-WROOM-1, arsitektur
                  Power-Path anti-brownout, struktur mekanik 12 part B-Rep, serta format komunikasi
                  USB Serial dan Cloudflare Edge API.
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                <div
                  data-crosshair-target
                  className="border border-line bg-canvas/95 px-3 py-2"
                >
                  <span className="mb-1.5 block font-mono text-[9px] font-bold tracking-[0.2em] text-muted">
                    STATUS VERIFIKASI BENCH
                  </span>
                  <SplitFlapText
                    words={TELEMETRY_FLAP_WORDS}
                    flipDuration={0.11}
                    stagger={0.045}
                    cycleDelay={2800}
                    flipsPerChar={5}
                    tileColor="var(--bg-elevated)"
                    textColor="var(--text-primary)"
                    tileRadius={0}
                    gap={3}
                    fontSize={16}
                    padTo={13}
                    depth={0.35}
                    loop
                    intro
                  />
                </div>

                {/* Magnet: Tarik mikro halus pada CTA utama */}
                <Magnet padding={56} magnetStrength={5} maxOffset={8} tilt={2}>
                  <Link
                    to="/console"
                    className="inline-flex min-h-[48px] items-center gap-3 bg-brand px-6 font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition-transform hover:brightness-110"
                  >
                    <span>HUBUNGKAN ESP32 DI KONSOL</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Magnet>
              </div>
            </div>

            {/* 4 Metrik Kunci Hardware + CallChip DRC Interaktif */}
            <AnimatedContent
              trigger="mount"
              distance={26}
              duration={0.55}
              stagger={0.08}
              ease="power3.out"
              className="mt-8 grid grid-cols-2 border border-line bg-canvas/95 sm:grid-cols-4"
            >
              <div data-crosshair-target className="border-b border-r border-line p-4 sm:border-b-0">
                <span className="font-mono text-[11px] text-muted">ENCLOSURE IP67</span>
                <div className="mt-1 font-display text-2xl text-ink tabular-nums sm:text-3xl">
                  120×80×45 MM
                </div>
                <span className="font-mono text-[10px] text-muted">PETG/ASA + TPU 95A</span>
              </div>
              <div
                data-crosshair-target
                className="border-b border-line p-4 sm:border-b-0 sm:border-r"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-muted">PCB 2-LAYER FR4</span>
                  <button
                    type="button"
                    onClick={triggerDrcCheck}
                    title="Uji ulang simulasi DRC PCB"
                    className="inline-flex items-center focus-visible:outline-none"
                  >
                    <CallChip
                      icon="terminal"
                      name="DRC"
                      argument={drcStatus === 'running' ? 'scanning...' : '0 ERR'}
                      status={drcStatus}
                      expectedMs={900}
                      size={22}
                      radius={0}
                      showTimer={false}
                      className="font-mono"
                    />
                  </button>
                </div>
                <div className="mt-1 font-display text-2xl text-ok tabular-nums sm:text-3xl">
                  0 DRC ERROR
                </div>
                <span className="font-mono text-[10px] text-muted">92×58MM + TAB USB-C</span>
              </div>
              <div data-crosshair-target className="border-r border-line p-4">
                <span className="font-mono text-[11px] text-muted">LDO REGULATOR</span>
                <div className="mt-1 font-display text-2xl text-ink tabular-nums sm:text-3xl">
                  <CountUp
                    from={0}
                    to={600}
                    suffix=" MA MAX"
                    duration={1.1}
                    easing="expo"
                    trigger="view"
                    replayOnHover
                  />
                </div>
                <span className="font-mono text-[10px] text-muted">AP2112K-3.3 (55uA Iq)</span>
              </div>
              <div data-crosshair-target className="p-4">
                <span className="font-mono text-[11px] text-muted">ESTIMASI SIAGA</span>
                <div className="mt-1 font-display text-2xl text-brand-text tabular-nums sm:text-3xl">
                  <CountUp
                    from={0}
                    to={44}
                    prefix="~"
                    suffix=" HARI"
                    duration={1.2}
                    easing="expo"
                    trigger="view"
                    replayOnHover
                  />
                </div>
                <span className="font-mono text-[10px] text-muted">18650 3000MAH @ 2% DUTY</span>
              </div>
            </AnimatedContent>
          </div>
        </section>

        {/* Bar Tab Navigasi Teknis */}
        <div className="relative z-10 border-b border-line bg-canvas">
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
                    active ? 'bg-brand text-[#0B0B0D]' : 'bg-canvas text-ink hover:bg-elevated'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Konten Tab */}
      <section className="mx-auto max-w-[1440px] px-6 pt-8 sm:px-10">
        {/* TAB 01: PINOUT ESP32-S3 — RubberSegment + WarmTooltip + ElectricBorder */}
        {activeTab === 'PINOUT' && (
          <AnimatedContent key="tab-pinout" trigger="mount" distance={20} duration={0.45}>
            <div className="flex flex-col justify-between gap-4 border border-line bg-surface p-4 lg:flex-row lg:items-center">
              <div className="max-w-full overflow-x-auto pb-1 lg:pb-0">
                <RubberSegment
                  items={PIN_DOMAIN_ITEMS}
                  value={pinDomain}
                  onChange={(val) => setPinDomain(val as PinDomain)}
                  trackColor="var(--bg-canvas)"
                  thumbColor="var(--text-primary)"
                  textColor="var(--text-primary)"
                  activeTextColor="var(--bg-canvas)"
                  size="sm"
                  radius={0}
                  inset={3}
                  equalSlots={false}
                  stretch={90}
                  squash={2}
                  draggable
                  aria-label="Filter domain pinout ESP32-S3"
                  className="font-mono"
                />
              </div>

              <div className="relative w-full lg:w-72">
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

            <div className="mt-5">
              <ElectricBorder
                color={signalHex}
                theme={theme}
                speed={0.95}
                chaos={0.35}
                spread={0.38}
                strands={2}
                thickness={1.25}
                glow={isLight ? 0.28 : 0.55}
                intensity={isLight ? 0.78 : 0.85}
                arcs={1}
                flicker={0.35}
                borderRadius={0}
                interactive
              >
                <div className="border border-brand/40 bg-elevated px-4 py-3.5 font-mono text-xs text-ink">
                  <strong className="text-brand-text">SAFE STRAPPING CHECK:</strong> Pin IO3, IO18
                  (boot glitch), IO45, IO46, dan IO26-IO32 (flash internal) sengaja tidak digunakan
                  agar ESP32-S3 selalu boot stabil di lapangan.
                </div>
              </ElectricBorder>
            </div>

            <div className="mt-5 overflow-x-auto border border-line bg-surface">
              <WarmTooltipGroup delay={200} warmWindow={340} travel={240} lean={0}>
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
                        <td
                          colSpan={5}
                          className="px-4 py-8 text-center font-mono text-xs text-muted"
                        >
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
                            <WarmTooltip
                              content={row.note}
                              shortcut={row.physicalPin}
                              side="top"
                              surfaceColor="var(--text-primary)"
                              inkColor="var(--bg-canvas)"
                              size="sm"
                              radius={0}
                              gap={8}
                              arrow
                            >
                              <button
                                type="button"
                                className="border-b border-dashed border-line-strong text-left font-mono text-xs font-bold text-ink transition-colors hover:border-brand hover:text-brand-text"
                              >
                                {row.gpio}
                              </button>
                            </WarmTooltip>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs font-bold text-brand-text">
                            <DecryptedText
                              text={row.net}
                              animateOn="hover"
                              effect="scramble"
                              sequential
                              revealDirection="start"
                              speed={28}
                              maxIterations={6}
                              scrambleColor="var(--accent-orange)"
                              characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_/-+"
                            />
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-ink">{row.target}</td>
                          <td className="px-4 py-3 text-xs text-muted">{row.note}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </WarmTooltipGroup>
            </div>
          </AnimatedContent>
        )}

        {/* TAB 02: POWER & BMS — SpotlightCard + ElectricBorder + Counter + SloshGauge + SpringCheck + StatusMark */}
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

              <AnimatedContent
                key="power-blocks"
                trigger="mount"
                distance={24}
                duration={0.5}
                stagger={0.08}
                className="mt-6 space-y-3 font-mono text-xs"
              >
                <SpotlightCard
                  theme={theme}
                  spotlightColor={signalHex}
                  intensity={0.14}
                  spotlightSize={220}
                  borderGlow={0.75}
                  className="p-4"
                  style={
                    { '--spotlight-card-surface': 'var(--bg-elevated)' } as React.CSSProperties
                  }
                >
                  <div className="font-bold text-brand-text">1. INPUT USB-C 16-PIN + ESD</div>
                  <p className="mt-1 text-ink">
                    Dua resistor pull-down terpisah R1 = 5.1k (CC1) dan R2 = 5.1k (CC2) menjamin
                    adaptor PD mengeluarkan 5V. Jalur data D+/D- diproteksi USBLC6-2SC6 (±15kV).
                  </p>
                </SpotlightCard>

                <SpotlightCard
                  theme={theme}
                  spotlightColor={signalHex}
                  intensity={0.14}
                  spotlightSize={220}
                  borderGlow={0.75}
                  className="p-4"
                  style={
                    { '--spotlight-card-surface': 'var(--bg-elevated)' } as React.CSSProperties
                  }
                >
                  <div className="font-bold text-brand-text">
                    2. CHARGER TP4056 + BMS DW01A/FS8205A
                  </div>
                  <p className="mt-1 text-ink">
                    R_PROG = 2.0k 1% membatasi arus charge 600 mA (disipasi terburuk 1.02 W, aman
                    di casing tertutup IP67). BMS melindungi dari over-discharge 2.4V dan short.
                  </p>
                </SpotlightCard>

                <div>
                  <ElectricBorder
                    color={signalHex}
                    theme={theme}
                    speed={1.05}
                    chaos={0.4}
                    spread={0.42}
                    strands={3}
                    thickness={1.3}
                    glow={isLight ? 0.3 : 0.6}
                    intensity={0.85}
                    arcs={1}
                    flicker={0.35}
                    borderRadius={0}
                    interactive
                  >
                    <SpotlightCard
                      theme={theme}
                      spotlightColor={signalHex}
                      intensity={0.18}
                      spotlightSize={240}
                      borderGlow={0.85}
                      className="p-4"
                      style={
                        { '--spotlight-card-surface': 'var(--bg-elevated)' } as React.CSSProperties
                      }
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-brand-text">
                        <span>3. LOAD SHARING (Q1 AO3401A + D1 SS34)</span>
                        <span className="border border-brand px-1.5 py-0.5 text-[10px]">
                          CRITICAL PATH
                        </span>
                      </div>
                      <p className="mt-1.5 text-ink">
                        Saat USB-C dicolok, V_SYS_PRE = 4.65V dan Q1 mati (Vgs = +0.35V) sehingga
                        beban sistem tidak mengganggu pengisian baterai. Saat USB dicabut, Q1 aktif
                        penuh dengan drop hanya 30.3 mV.
                      </p>
                    </SpotlightCard>
                  </ElectricBorder>
                </div>

                <SpotlightCard
                  theme={theme}
                  spotlightColor={signalHex}
                  intensity={0.14}
                  spotlightSize={220}
                  borderGlow={0.75}
                  className="p-4"
                  style={
                    { '--spotlight-card-surface': 'var(--bg-elevated)' } as React.CSSProperties
                  }
                >
                  <div className="font-bold text-brand-text">
                    4. REGULATOR AP2112K-3.3 + BULK 47uF
                  </div>
                  <p className="mt-1 text-ink">
                    Rel 3.3V menopang puncak 547 mA (di bawah batas 600 mA). Buzzer 85 dB
                    ditenagai langsung dari rel V_SYS agar lonjakan induktif tidak mereset MCU.
                  </p>
                </SpotlightCard>
              </AnimatedContent>
            </div>

            <AnimatedContent
              key="power-budget"
              trigger="mount"
              distance={24}
              delay={0.12}
              duration={0.55}
              className="border border-line bg-surface p-6 lg:col-span-5"
            >
              <h2 className="font-display text-3xl uppercase text-ink">BUDGET ARUS REL 3.3V</h2>

              {/* Display Mekanis Counter + 2 SloshGauge (Rel 3.3V & Baterai 18650 Interaktif) */}
              <div className="mt-4 border border-line bg-canvas p-4">
                <div className="flex items-center justify-between font-mono text-[10px] text-muted">
                  <span>SIMULATOR BEBAN REL 3.3V</span>
                  <span className="font-bold text-ok tabular-nums">
                    HEADROOM +{600 - activePowerProfile.currentMa} mA
                  </span>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <Counter
                    value={activePowerProfile.currentMa}
                    locale="id-ID"
                    minDigits={3}
                    suffix=" mA"
                    fontSize={42}
                    fontWeight={700}
                    textColor={
                      activePowerProfile.currentMa > 500
                        ? 'var(--accent-orange-text)'
                        : 'var(--text-primary)'
                    }
                    duration={0.55}
                    bounce={0.18}
                    stagger={0.035}
                    fade={0.25}
                    motionBlur
                    intro={false}
                    tabular
                    className="font-mono"
                  />
                  <span className="font-mono text-xs text-muted tabular-nums">/ 600 mA</span>
                </div>

                <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted">
                  {activePowerProfile.detail}
                </p>

                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  {POWER_PROFILES.map((prof) => {
                    const selected = prof.id === powerMode;
                    return (
                      <button
                        key={prof.id}
                        type="button"
                        onClick={() => setPowerMode(prof.id)}
                        className={`min-h-[34px] border px-2 font-mono text-[10px] font-bold transition-colors ${
                          selected
                            ? 'border-brand bg-brand text-[#0B0B0D]'
                            : 'border-line bg-surface text-ink hover:border-ink'
                        }`}
                      >
                        {prof.shortLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Pasangan SloshGauge: Beban LDO 3.3V + Simulator Baterai 18650 */}
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
                  <div className="flex items-center gap-3">
                    <SloshGauge
                      value={railLoadPct}
                      interactive={false}
                      showValue
                      liquidColor={railLoadPct > 85 ? signalHex : okHex}
                      glassColor="var(--bg-surface)"
                      width={62}
                      height={110}
                      radius={0}
                      ticks={4}
                      viscosity={0.18}
                      tilt={0.45}
                      splash={0.4}
                      unit="%"
                      ariaLabel="Persentase beban arus rel 3.3V"
                    />
                    <div className="font-mono text-[10px] leading-relaxed tabular-nums">
                      <span className="block font-bold text-ink">REL 3.3V</span>
                      <span className="block text-muted">{activePowerProfile.currentMa} mA</span>
                      <span className="mt-1 block text-brand-text">MAX 600 mA</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <SloshGauge
                      value={batteryPct}
                      onChange={setBatteryPct}
                      interactive
                      showValue
                      liquidColor={batteryPct < 25 ? signalHex : okHex}
                      glassColor="var(--bg-surface)"
                      width={62}
                      height={110}
                      radius={0}
                      ticks={4}
                      viscosity={0.15}
                      tilt={0.48}
                      splash={0.42}
                      unit="%"
                      ariaLabel="Simulasi kapasitas baterai 18650 (seret vertikal)"
                    />
                    <div className="font-mono text-[10px] leading-relaxed tabular-nums">
                      <span className="block font-bold text-ink">18650 CELL</span>
                      <span className="block text-ok">{batteryVoltage} V</span>
                      <span className="mt-1 block text-muted">~{estimatedStandbyDays} HARI</span>
                      <span className="block text-[9px] text-brand-text">SERET UJI</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3 font-mono text-xs tabular-nums">
                {POWER_PROFILES.filter((p) => p.id !== 'SLEEP').map((item) => {
                  const pct = Math.round((item.currentMa / 600) * 100);
                  const isFocused = item.id === powerMode;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPowerMode(item.id)}
                      className={`block w-full border p-2.5 text-left transition-colors ${
                        isFocused
                          ? 'border-brand bg-elevated'
                          : 'border-transparent bg-transparent hover:border-line'
                      }`}
                    >
                      <div className="flex justify-between gap-2">
                        <span className="text-muted">{item.label}</span>
                        <span className="shrink-0 font-bold text-ink">
                          {item.currentMa} / 600 mA
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full border border-line bg-canvas">
                        <div
                          className={`h-full transition-all duration-300 ${
                            pct > 85 ? 'bg-brand' : 'bg-ok'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* FIRST POWER-UP CHECKLIST interaktif dengan SpringCheck + StatusMark */}
              <div className="mt-7 border-t border-line pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusMark
                    status={checklistStatus}
                    progress={checkedCount / POWER_UP_CHECKS.length}
                    label="FIRST POWER-UP CHECKLIST (TEST POINTS)"
                    color="var(--text-primary)"
                    doneColor="var(--status-ok)"
                    size={18}
                    fontSize={11}
                    strike={false}
                    className="font-mono font-bold"
                  />
                  <span className="font-mono text-[10px] font-bold text-muted tabular-nums">
                    {checkedCount}/{POWER_UP_CHECKS.length} PASS
                  </span>
                </div>

                <div className="mt-3 flex flex-col divide-y divide-line border border-line bg-canvas px-3 py-1">
                  {POWER_UP_CHECKS.map((stepText, idx) => (
                    <SpringCheck
                      key={stepText}
                      label={stepText}
                      checked={powerChecks[idx]}
                      onChange={(next) =>
                        setPowerChecks((prev) => prev.map((v, i) => (i === idx ? next : v)))
                      }
                      color="var(--text-primary)"
                      fillColor="var(--status-ok)"
                      checkColor={isLight ? '#ffffff' : '#0b0b0d'}
                      boxSize={18}
                      boxRadius={0}
                      fontSize={11.5}
                      bounce={0.22}
                      strikeLag={0.1}
                      doneOpacity={0.5}
                      strike="left"
                      className="w-full font-mono"
                    />
                  ))}
                </div>
              </div>
            </AnimatedContent>
          </div>
        )}

        {/* TAB 03: MEKANIK IP67 — AnimatedList Z-Stackup + PixelTransition / ModelViewer 3D + Counter BOM */}
        {activeTab === 'MECHANICAL' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="border border-line bg-surface p-6 lg:col-span-7">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-3xl uppercase text-ink">
                    Z-STACKUP VERTIKAL CASING IP67 (45.0 MM)
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Pilih atau arahkan kursor/tombol panah pada 7 layer B-Rep Fusion 360 untuk
                    memeriksa toleransi manufaktur dan jarak bebas RF.
                  </p>
                </div>
                <span className="font-mono text-[10px] font-bold text-brand-text">
                  KEYBOARD ↑ / ↓ AKTIF
                </span>
              </div>

              <div className="mt-5">
                <AnimatedList
                  items={zStackupItems}
                  initialSelectedIndex={0}
                  onItemSelect={(_item: AnimatedListItem, index: number) =>
                    setSelectedLayerIndex(index)
                  }
                  animation="slide"
                  theme={theme}
                  accentColor={signalHex}
                  width="100%"
                  maxHeight={420}
                  radius={0}
                  gap={6}
                  stagger={0.045}
                  frame
                  showGradients={false}
                  displayScrollbar
                  selectOnHover
                  enableArrowNavigation
                  renderItem={(_item: AnimatedListItem, index: number, isSelected: boolean) => {
                    const layer = Z_STACKUP_LAYERS[index];
                    return (
                      <div className="flex w-full flex-col justify-between gap-1 font-mono text-xs tabular-nums sm:flex-row sm:items-center">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`border px-1.5 py-0.5 text-[10px] font-bold ${layer.badgeTone}`}
                          >
                            L{String(Z_STACKUP_LAYERS.length - index).padStart(2, '0')}
                          </span>
                          <span
                            className={`font-bold ${
                              isSelected ? 'text-brand-text' : 'text-ink'
                            }`}
                          >
                            {layer.z}
                          </span>
                        </div>
                        <span className="text-[11px] text-muted sm:text-right">{layer.name}</span>
                      </div>
                    );
                  }}
                />
              </div>

              <div className="mt-3 border border-line bg-canvas p-4 font-mono text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-brand-text">
                    INSPEKSI LAYER: {activeZLayer.z}
                  </span>
                  <span className="border border-line px-2 py-0.5 text-[10px] text-ink tabular-nums">
                    TEBAL: {activeZLayer.thickness}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-xs leading-relaxed text-ink">
                  <strong className="font-semibold">{activeZLayer.name}:</strong>{' '}
                  {activeZLayer.spec}
                </p>
              </div>

              <div className="mt-6 border border-line bg-canvas p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-brand-text">
                    INSPEKTOR VISUAL CAD &amp; B-REP
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCadViewMode('XRAY_2D')}
                      className={`min-h-[32px] border px-2.5 font-mono text-[10px] font-bold ${
                        cadViewMode === 'XRAY_2D'
                          ? 'border-ink bg-ink text-canvas'
                          : 'border-line bg-surface text-ink hover:border-ink'
                      }`}
                    >
                      X-RAY 2D
                    </button>
                    <button
                      type="button"
                      onClick={() => setCadViewMode('CAD_3D')}
                      className={`inline-flex min-h-[32px] items-center gap-1 border px-2.5 font-mono text-[10px] font-bold ${
                        cadViewMode === 'CAD_3D'
                          ? 'border-brand bg-brand text-[#0B0B0D]'
                          : 'border-line bg-surface text-ink hover:border-ink'
                      }`}
                    >
                      <Box className="h-3 w-3" aria-hidden="true" />
                      <span>3D VIEWER (.GLB)</span>
                    </button>
                  </div>
                </div>

                {cadViewMode === 'XRAY_2D' ? (
                  <PixelTransition
                    pixelColor={signalHex}
                    gridSize={14}
                    pixelShape="square"
                    pattern="dither"
                    pixelAnimation="pop"
                    randomness={0.2}
                    animationStepDuration={0.34}
                    trigger="hover"
                    aspectRatio="46%"
                    className="border border-line bg-[#0B0B0D]"
                    firstContent={
                      <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0D] p-4 text-[#F4F4F0]">
                        <div className="flex items-center justify-between font-mono text-[10px] text-[#A6A6AE]">
                          <span>LAYER 01 / SHELL EKSTERIOR PETG + TPU 95A</span>
                          <span className="text-[#FF551A]">120 × 80 × 45 MM</span>
                        </div>
                        <svg
                          viewBox="0 0 460 140"
                          className="h-auto w-full"
                          role="img"
                          aria-label="Tampak luar casing IP67 ORIVEX"
                        >
                          <rect x="44" y="16" width="372" height="108" rx="14" fill="#141418" stroke="#F4F4F0" strokeWidth="2.5" />
                          <path d="M44 40 V30 A14 14 0 0 1 58 16 H70" fill="none" stroke="#FF551A" strokeWidth="4" />
                          <path d="M390 16 H402 A14 14 0 0 1 416 30 V40" fill="none" stroke="#FF551A" strokeWidth="4" />
                          <path d="M44 100 V110 A14 14 0 0 0 58 124 H70" fill="none" stroke="#FF551A" strokeWidth="4" />
                          <path d="M390 124 H402 A14 14 0 0 0 416 110 V100" fill="none" stroke="#FF551A" strokeWidth="4" />
                          <circle cx="155" cy="70" r="38" fill="#0B0B0D" stroke="#FF551A" strokeWidth="2" />
                          <text x="155" y="67" textAnchor="middle" fill="#F4F4F0" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">
                            TAP ZONE
                          </text>
                          <text x="155" y="81" textAnchor="middle" fill="#FF551A" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
                            RF 1.6MM WALL
                          </text>
                          <rect x="258" y="36" width="110" height="50" fill="#05080F" stroke="#F4F4F0" strokeWidth="1.6" />
                          <text x="270" y="57" fill="#22C55E" fontFamily="JetBrains Mono, monospace" fontSize="9">
                            ORIVEX POS 31
                          </text>
                          <text x="270" y="73" fill="#E2E8F0" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700">
                            IP67 SEALED
                          </text>
                          <circle cx="278" cy="103" r="4" fill="#22C55E" />
                          <circle cx="302" cy="103" r="4" fill="#FF551A" />
                          <circle cx="326" cy="103" r="4" fill="#38BDF8" />
                        </svg>
                      </div>
                    }
                    secondContent={
                      <div className="flex h-full w-full flex-col justify-between bg-[#091118] p-4 text-[#E2E8F0]">
                        <div className="flex items-center justify-between font-mono text-[10px] text-[#38BDF8]">
                          <span>LAYER 02 / X-RAY PCB 2-LAYER + ANTENA + 18650</span>
                          <span className="text-[#22C55E]">OFFSET EDDY +6MM</span>
                        </div>
                        <svg
                          viewBox="0 0 460 140"
                          className="h-auto w-full"
                          role="img"
                          aria-label="X-Ray internal PCB 2-Layer dan sel 18650 ORIVEX"
                        >
                          <rect x="52" y="18" width="356" height="104" fill="#0D221A" stroke="#22C55E" strokeWidth="2" strokeDasharray="5 3" />
                          <rect x="234" y="68" width="154" height="40" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.8" />
                          <text x="311" y="92" textAnchor="middle" fill="#38BDF8" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700">
                            LI-ION 18650 3000MAH
                          </text>
                          <rect x="74" y="28" width="96" height="82" fill="none" stroke="#FF551A" strokeWidth="2" />
                          <rect x="84" y="38" width="76" height="62" fill="none" stroke="#FF551A" strokeWidth="1.2" strokeDasharray="3 2" />
                          <text x="122" y="73" textAnchor="middle" fill="#FF551A" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700">
                            COIL 13.56M
                          </text>
                          <rect x="190" y="28" width="76" height="32" fill="#141418" stroke="#F4F4F0" strokeWidth="1.5" />
                          <text x="228" y="48" textAnchor="middle" fill="#F4F4F0" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700">
                            ESP32-S3
                          </text>
                          <rect x="282" y="28" width="52" height="26" fill="#141418" stroke="#22C55E" strokeWidth="1.4" />
                          <text x="308" y="44" textAnchor="middle" fill="#22C55E" fontFamily="JetBrains Mono, monospace" fontSize="8">
                            DS3231
                          </text>
                          <rect x="344" y="28" width="44" height="26" fill="#141418" stroke="#FF551A" strokeWidth="1.4" />
                          <text x="366" y="44" textAnchor="middle" fill="#FF551A" fontFamily="JetBrains Mono, monospace" fontSize="8">
                            USB-C
                          </text>
                        </svg>
                      </div>
                    }
                  />
                ) : (
                  <div className="border border-line bg-surface">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".glb,.gltf"
                      onChange={handleModelFileChange}
                      className="sr-only"
                      aria-label="Unggah file 3D GLB atau GLTF"
                    />

                    {localModelUrl ? (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated px-3 py-2 font-mono text-[10px]">
                          <span className="truncate font-bold text-ink">
                            MODEL AKTIF: {localModelName}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="border border-line-strong bg-canvas px-2 py-1 font-bold text-ink hover:border-brand"
                            >
                              GANTI .GLB
                            </button>
                            <button
                              type="button"
                              onClick={handleClearModel}
                              aria-label="Tutup model 3D"
                              className="border border-line-strong bg-canvas p-1 text-muted hover:border-danger hover:text-danger"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <ModelViewer
                          url={localModelUrl}
                          width="100%"
                          height={320}
                          environment="studio"
                          environmentIntensity={isLight ? 1.1 : 0.85}
                          exposure={1}
                          autoRotate
                          autoRotateSpeed={0.45}
                          autoRotateDelay={2}
                          dragRotate
                          zoom
                          hoverTilt={0.12}
                          float={0.2}
                          shadow
                          shadowOpacity={isLight ? 0.32 : 0.55}
                          intro="rise"
                          startAngle={-35}
                          tilt={12}
                          fit={0.82}
                          resetOnDoubleClick
                        />
                        <div className="border-t border-line bg-canvas px-3 py-1.5 font-mono text-[10px] text-muted">
                          GESER: PUTAR 3D | CTRL+SCROLL: ZOOM | DOUBLE-CLICK: RESET SUDUT
                        </div>
                      </div>
                    ) : (
                      <div className="flex min-h-[260px] flex-col items-center justify-center p-6 text-center">
                        <Box className="h-8 w-8 text-brand-text" aria-hidden="true" />
                        <p className="mt-3 font-mono text-xs font-bold uppercase text-ink">
                          PENAMPIL 3D B-REP FUSION 360 SIAP PAKAI
                        </p>
                        <p className="mt-1 max-w-md text-xs text-muted">
                          Muat file ekspor <code className="font-mono text-ink">.glb</code> atau{' '}
                          <code className="font-mono text-ink">.gltf</code> casing IP67 / PCB
                          2-Layer dari komputer untuk inspeksi putar 360° langsung di browser
                          (proses 100% lokal).
                        </p>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-4 inline-flex min-h-[40px] items-center gap-2 bg-brand px-4 font-mono text-xs font-bold text-[#0B0B0D] hover:brightness-110"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>MUAT FILE .GLB / .GLTF LOKAL</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <AnimatedContent
              key="mech-bom"
              trigger="mount"
              distance={24}
              delay={0.12}
              duration={0.55}
              className="border border-line bg-surface p-6 lg:col-span-5"
            >
              <h2 className="font-display text-3xl uppercase text-ink">
                STRATEGI PROTOTIPE GRAND FINAL (6 HARI)
              </h2>
              <p className="mt-2 text-sm text-muted">
                Untuk tenggat singkat antara pengumuman finalis hingga Grand Final FTI UII, demo
                fisik menggunakan 1-2 unit prototipe modul jadi dalam casing 3D print PETG rapi.
              </p>

              <div className="mt-4 flex items-center justify-between gap-2 border border-line bg-canvas p-2.5 font-mono text-[11px]">
                <span className="font-bold text-muted">SKALA PRODUKSI DEMO:</span>
                <div className="flex gap-1.5">
                  {[1, 2, 5].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setBomMultiplier(qty)}
                      className={`min-h-[30px] border px-2.5 font-bold ${
                        bomMultiplier === qty
                          ? 'border-brand bg-brand text-[#0B0B0D]'
                          : 'border-line bg-surface text-ink hover:border-ink'
                      }`}
                    >
                      {qty}× SET
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 divide-y divide-line border border-line font-mono text-xs tabular-nums">
                {BOM_ITEMS.map(([item, price]) => (
                  <div key={item} className="flex justify-between px-4 py-2.5">
                    <span className="text-muted">{item}</span>
                    <span className="font-bold text-ink">
                      Rp {FORMAT_IDR_NUM.format(price * bomMultiplier)}
                    </span>
                  </div>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-elevated px-4 py-3.5 font-bold">
                  <span className="text-ink">TOTAL ({bomMultiplier}× PAKET DEMO)</span>
                  <Counter
                    value={totalBomCost}
                    locale="id-ID"
                    prefix="Rp "
                    fontSize={20}
                    fontWeight={700}
                    textColor="var(--accent-orange-text)"
                    duration={0.6}
                    bounce={0.18}
                    stagger={0.03}
                    fade={0.22}
                    motionBlur
                    intro={false}
                    tabular
                    className="font-mono"
                  />
                </div>
              </div>
            </AnimatedContent>
          </div>
        )}

        {/* TAB 04: PROTOKOL SERIAL & CLOUDFLARE API — SpotlightCard + CallChip + StatusMark */}
        {activeTab === 'PROTOCOL' && (
          <AnimatedContent
            key="tab-protocol"
            trigger="mount"
            distance={24}
            duration={0.5}
            stagger={0.1}
            className="grid grid-cols-1 gap-6 lg:grid-cols-2"
          >
            <SpotlightCard
              theme={theme}
              spotlightColor={signalHex}
              intensity={0.13}
              spotlightSize={280}
              borderGlow={0.75}
              proximity={90}
              className="p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-brand-text">
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                  <span>JALUR 1: USB-C WEB SERIAL (115200 BAUD, OFFLINE)</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('serial', SERIAL_SAMPLE)}
                  className="inline-flex min-h-[36px] items-center border border-line-strong bg-canvas px-3 font-mono text-[11px] font-bold text-ink hover:border-brand"
                >
                  <StatusMark
                    status={copiedId === 'serial' ? 'done' : 'pending'}
                    label={copiedId === 'serial' ? 'TERSALIN' : 'SALIN'}
                    color={copiedId === 'serial' ? 'var(--status-ok)' : 'var(--text-primary)'}
                    doneColor="var(--status-ok)"
                    size={15}
                    fontSize={11}
                    strike={false}
                  />
                </button>
              </div>
              <p className="mt-2 text-sm text-muted">
                Setiap kali gelang NFC ditempelkan ke modul PN532, ESP32 mencetak 1 baris CSV lewat
                USB Serial. Halaman /console membaca baris ini secara langsung tanpa butuh
                internet.
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={triggerSyncPulse}
                  title="Klik untuk mensimulasikan ulang handshake SYNC_OK"
                  className="inline-flex items-center focus-visible:outline-none"
                >
                  <CallChip
                    icon="terminal"
                    name="SYNC_OK"
                    argument={
                      syncChipStatus === 'running' ? 'POS31 syncing...' : 'POS31 · 4.08V · 94%'
                    }
                    status={syncChipStatus}
                    expectedMs={850}
                    size={28}
                    radius={0}
                    showTimer
                    className="font-mono"
                  />
                </button>
                <span className="font-mono text-[10px] text-muted">KLIK CHIP UNTUK UJI SYNC</span>
              </div>

              <div className="mt-3 border border-b-0 border-line bg-[#0B0B0D] px-4 py-2.5 font-mono text-[11px] text-[#22C55E] tabular-nums">
                <div className="mb-1 flex items-center justify-between text-[10px] text-[#A6A6AE]">
                  <span>LIVE UART STREAM MONITOR (115200 BAUD)</span>
                  <span className="text-[#FF551A]">RX ACTIVE</span>
                </div>
                <div className="min-h-[20px] overflow-x-auto">
                  <TextType
                    text={SERIAL_LINES}
                    typingSpeed={34}
                    deletingSpeed={18}
                    pauseDuration={1800}
                    deleteMode="select"
                    cursorStyle="block"
                    cursorGlide
                    showCursor
                    cursorColor="#22C55E"
                    prefix="> "
                    prefixColor="#FF551A"
                    loop
                  />
                </div>
              </div>

              <pre className="overflow-x-auto border border-line bg-[#111115] p-4 font-mono text-xs leading-relaxed text-[#22C55E] tabular-nums">
                {SERIAL_SAMPLE}
              </pre>
            </SpotlightCard>

            <SpotlightCard
              theme={theme}
              spotlightColor={signalHex}
              intensity={0.13}
              spotlightSize={280}
              borderGlow={0.75}
              proximity={90}
              className="p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-brand-text">
                  <Radio className="h-4 w-4" aria-hidden="true" />
                  <span>JALUR 2: POST /api/esp32/ingest (CLOUDFLARE -&gt; SUPABASE)</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('json', CLOUDFLARE_JSON_SAMPLE)}
                  className="inline-flex min-h-[36px] items-center border border-line-strong bg-canvas px-3 font-mono text-[11px] font-bold text-ink hover:border-brand"
                >
                  <StatusMark
                    status={copiedId === 'json' ? 'done' : 'pending'}
                    label={copiedId === 'json' ? 'TERSALIN' : 'SALIN'}
                    color={copiedId === 'json' ? 'var(--status-ok)' : 'var(--text-primary)'}
                    doneColor="var(--status-ok)"
                    size={15}
                    fontSize={11}
                    strike={false}
                  />
                </button>
              </div>
              <p className="mt-2 text-sm text-muted">
                Saat tersambung ke hotspot HP/Wi-Fi, ESP32 mengirim payload JSON berikut dengan
                header <code className="font-mono text-ink">X-ORIVEX-KEY</code> ke Cloudflare Pages
                Function untuk disimpan ke Supabase Realtime.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-b-0 border-line bg-elevated px-4 py-2 font-mono text-[11px]">
                <span className="text-muted">SAMPLE TAG UID (ISO 14443A):</span>
                <DecryptedText
                  text="04A1B2C301"
                  animateOn="inViewHover"
                  effect="scramble"
                  sequential
                  speed={40}
                  scrambleColor="var(--accent-orange)"
                  characters="0123456789ABCDEF"
                  className="font-bold text-brand-text tabular-nums"
                />
              </div>

              <pre className="overflow-x-auto border border-line bg-[#0B0B0D] p-4 font-mono text-xs leading-relaxed text-[#F4F4F0] tabular-nums">
                {CLOUDFLARE_JSON_SAMPLE}
              </pre>
            </SpotlightCard>
          </AnimatedContent>
        )}
      </section>
    </main>
  );
};