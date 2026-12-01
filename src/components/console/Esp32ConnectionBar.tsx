import React from 'react';
import {
  Clock,
  Cloud,
  Play,
  Radio,
  RotateCcw,
  Usb,
  Volume2,
  VolumeX,
} from 'lucide-react';

export interface DemoStepItem {
  step: number;
  label: string;
  cue: string;
}

export const DEMO_STEPS: DemoStepItem[] = [
  {
    step: 1,
    label: '[1] SYNC ESP-NOW',
    cue: 'SKRIP JURI (00:00-00:45): Tunjukkan 4 pos kontrol menyinkronkan jam RTC DS3231 (±2 ppm) secara offline lewat protokol ESP-NOW tanpa sinyal internet.',
  },
  {
    step: 2,
    label: '[2] TAP NORMAL #08',
    cue: 'SKRIP JURI (00:45-01:45): Simulasikan pelari #08 menempelkan gelang RFID ke Pos Finish (<50 ms) + uji semprot air IP67 hingga masuk leaderboard valid.',
  },
  {
    step: 3,
    label: '[3] ANTI-CHEAT #09',
    cue: 'SKRIP JURI (01:45-02:45): Pelari #09 melompati POS 31 langsung ke FINISH. Sistem otomatis menandai status MISSED PUNCH / DNF tanpa rekap manual.',
  },
  {
    step: 4,
    label: '[4] AI SAR ALERT #07',
    cue: 'SKRIP JURI (02:45-04:00): Model Isolation Forest 64-tree mendeteksi keterlambatan ekstrem Pelari #07 di segmen POS 31->32 (skor >0.60) dan memicu Early SAR Alert.',
  },
  {
    step: 5,
    label: '[5] STRUK 58MM',
    cue: 'SKRIP JURI (04:00-05:00): Pilih pelari valid di tabel, cetak struk split-time 58 mm dalam <3 detik, lalu arahkan juri memindai QR Leaderboard.',
  },
];

interface Esp32ConnectionBarProps {
  clockLabel: string;
  usbConnected: boolean;
  usbPortLabel: string;
  cloudConnected: boolean;
  soundEnabled: boolean;
  activeDemoStep: number | null;
  onToggleSound: () => void;
  onConnectUsb: () => void;
  onSyncEspNow: () => void;
  onRunDemoStep: (step: number) => void;
  onResetDemo: () => void;
}

export const Esp32ConnectionBar: React.FC<Esp32ConnectionBarProps> = ({
  clockLabel,
  usbConnected,
  usbPortLabel,
  cloudConnected,
  soundEnabled,
  activeDemoStep,
  onToggleSound,
  onConnectUsb,
  onSyncEspNow,
  onRunDemoStep,
  onResetDemo,
}) => {
  const activeStepObj = DEMO_STEPS.find((d) => d.step === activeDemoStep);

  return (
    <section className="border-b border-line bg-surface">
      <div className="mx-auto max-w-[1440px] px-6 py-5 sm:px-10">
        {/* Baris 1: Judul, Jam RTC & Tombol Koneksi Hardware */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="bg-brand px-2 py-0.5 font-bold text-[#0B0B0D]">
                ORIVEX COMMAND CONSOLE
              </span>
              <span
                className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-bold ${
                  usbConnected
                    ? 'border-ok text-ok bg-ok/10'
                    : 'border-line-strong text-muted bg-canvas'
                }`}
              >
                <Usb className="h-3 w-3" aria-hidden="true" />
                {usbConnected ? `USB AKTIF: ${usbPortLabel}` : 'USB ESP32: STANDBY'}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-bold ${
                  cloudConnected
                    ? 'border-ok text-ok bg-ok/10'
                    : 'border-line-strong text-muted bg-canvas'
                }`}
              >
                <Cloud className="h-3 w-3" aria-hidden="true" />
                {cloudConnected ? 'SUPABASE REALTIME' : 'MODE LOKAL OFFLINE'}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-4">
              <h1 className="font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
                KALIURANG - MERAPI TRIAL 2026
              </h1>
              <div className="inline-flex items-center gap-1.5 border border-line bg-canvas px-3 py-1 font-mono text-xs font-bold text-ink tabular-nums">
                <Clock className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                <span>RTC DS3231: {clockLabel} WIB</span>
              </div>
            </div>
          </div>

          {/* Kontrol Hardware & Audio */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onConnectUsb}
              className={`inline-flex min-h-[44px] items-center gap-2 px-4 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                usbConnected
                  ? 'border border-ok bg-ok/10 text-ok'
                  : 'bg-brand text-[#0B0B0D] hover:brightness-110'
              }`}
            >
              <Usb className="h-4 w-4" aria-hidden="true" />
              <span>{usbConnected ? 'PUTUSKAN USB-C' : 'HUBUNGKAN ESP32 USB-C'}</span>
            </button>

            <button
              type="button"
              onClick={onSyncEspNow}
              className="inline-flex min-h-[44px] items-center gap-2 border border-line-strong bg-canvas px-4 font-mono text-xs font-bold text-ink hover:border-ink"
            >
              <Radio className="h-4 w-4 text-brand-text" aria-hidden="true" />
              <span>SYNC ESP-NOW</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Matikan suara buzzer' : 'Aktifkan suara buzzer'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-line-strong bg-canvas px-3 font-mono text-xs text-ink hover:border-ink"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-ok" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-muted" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onResetDemo}
              aria-label="Reset semua data simulasi"
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-line-strong bg-canvas px-3.5 font-mono text-xs font-bold text-muted hover:border-danger hover:text-danger"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">RESET</span>
            </button>
          </div>
        </div>

        {/* Baris 2: Koreografi 1-Klik Demo Grand Final 5 Menit */}
        <div className="mt-5 border border-line bg-canvas p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 pr-2 font-mono text-[11px] font-bold text-brand-text">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>DEMO 5 MENIT:</span>
            </span>
            {DEMO_STEPS.map((item) => {
              const active = activeDemoStep === item.step;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => onRunDemoStep(item.step)}
                  className={`min-h-[38px] border px-3 font-mono text-[11px] font-bold transition-colors ${
                    active
                      ? 'border-ink bg-ink text-canvas'
                      : 'border-line bg-surface text-ink hover:border-brand hover:text-brand-text'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {activeStepObj && (
            <div className="mt-3 border-t border-line pt-2.5 font-mono text-xs leading-relaxed text-ink">
              {activeStepObj.cue}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};