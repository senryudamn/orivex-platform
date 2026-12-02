import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import LatticeLoader from '../reactbits/LatticeLoader';
import StatusMark from '../reactbits/StatusMark';
import CallChip, { type CallChipStatus } from '../reactbits/CallChip';
import HoldButton from '../reactbits/HoldButton';
import Stepper, { Step } from '../reactbits/Stepper';
import TextType from '../reactbits/TextType';

export interface DemoStepItem {
  step: number;
  shortTitle: string;
  label: string;
  cue: string;
}

export const DEMO_STEPS: DemoStepItem[] = [
  {
    step: 1,
    shortTitle: 'SYNC ESP-NOW',
    label: '[1] SYNC ESP-NOW',
    cue: 'SKRIP JURI (00:00-00:45): Tunjukkan 4 pos kontrol menyinkronkan jam RTC DS3231 (±2 ppm) secara offline lewat protokol ESP-NOW tanpa sinyal internet.',
  },
  {
    step: 2,
    shortTitle: 'TAP #08',
    label: '[2] TAP NORMAL #08',
    cue: 'SKRIP JURI (00:45-01:45): Simulasikan pelari #08 menempelkan gelang RFID ke Pos Finish (<50 ms) + uji semprot air IP67 hingga masuk leaderboard valid.',
  },
  {
    step: 3,
    shortTitle: 'ANTI-CHEAT',
    label: '[3] ANTI-CHEAT #09',
    cue: 'SKRIP JURI (01:45-02:45): Pelari #09 melompati POS 31 langsung ke FINISH. Sistem otomatis menandai status MISSED PUNCH / DNF tanpa rekap manual.',
  },
  {
    step: 4,
    shortTitle: 'AI SAR #07',
    label: '[4] AI SAR ALERT #07',
    cue: 'SKRIP JURI (02:45-04:00): Model Isolation Forest 64-tree mendeteksi keterlambatan ekstrem Pelari #07 di segmen POS 31->32 (skor >0.60) dan memicu Early SAR Alert.',
  },
  {
    step: 5,
    shortTitle: 'STRUK 58MM',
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
  const { theme } = useTheme();
  const signalHex = theme === 'light' ? '#ff4500' : '#ff551a';

  const [syncChipStatus, setSyncChipStatus] = useState<CallChipStatus>('idle');
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => clearTimeout(syncTimerRef.current);
  }, []);

  const handleSyncClick = () => {
    onSyncEspNow();
    setSyncChipStatus('running');
    clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => setSyncChipStatus('done'), 850);
  };

  const currentStep = activeDemoStep ?? 1;

  return (
    <section className="border-b border-line bg-surface">
      <div className="mx-auto max-w-[1440px] px-6 py-5 sm:px-10">
        {/* Baris 1: Judul, Status Koneksi (StatusMark + LatticeLoader) & Kontrol Hardware */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="bg-brand px-2 py-0.5 font-bold text-[#0B0B0D]">
                ORIVEX COMMAND CONSOLE
              </span>

              <span
                className={`inline-flex items-center border px-2 py-0.5 font-bold ${
                  usbConnected
                    ? 'border-ok bg-ok/10 text-ok'
                    : 'border-line-strong bg-canvas text-muted'
                }`}
              >
                <StatusMark
                  status={usbConnected ? 'done' : 'pending'}
                  label={usbConnected ? `USB AKTIF: ${usbPortLabel}` : 'USB ESP32: STANDBY'}
                  color={usbConnected ? 'var(--status-ok)' : 'var(--text-muted)'}
                  doneColor="var(--status-ok)"
                  size={14}
                  fontSize={10.5}
                  strike={false}
                />
              </span>

              <span
                className={`inline-flex items-center border px-2 py-0.5 font-bold ${
                  cloudConnected
                    ? 'border-ok bg-ok/10 text-ok'
                    : 'border-line-strong bg-canvas text-muted'
                }`}
              >
                <LatticeLoader
                  status={cloudConnected ? 'working' : 'done'}
                  pattern="orbit"
                  grid={3}
                  shape="square"
                  label="SUPABASE REALTIME"
                  doneLabel="MODE LOKAL OFFLINE"
                  color={cloudConnected ? 'var(--status-ok)' : 'var(--text-muted)'}
                  doneColor="var(--text-muted)"
                  cellSize={3}
                  gap={1.5}
                  fontSize={10.5}
                  showTimer={false}
                />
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

          {/* Kontrol Hardware (CallChip + HoldButton Anti-Reset Tidak Sengaja) */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Tombol langsung memanggil onConnectUsb agar Web Serial user gesture 100% aman */}
            <button
              type="button"
              onClick={onConnectUsb}
              className="inline-flex min-h-[44px] items-center focus-visible:outline-none"
            >
              <CallChip
                icon="terminal"
                name={usbConnected ? 'USB-C' : 'ESP32 USB-C'}
                argument={usbConnected ? 'PUTUSKAN' : 'HUBUNGKAN'}
                status={usbConnected ? 'done' : 'idle'}
                size={42}
                radius={0}
                color={usbConnected ? 'var(--status-ok)' : '#0B0B0D'}
                surfaceColor={usbConnected ? 'var(--bg-canvas)' : signalHex}
                doneColor="var(--status-ok)"
                showTimer={false}
                className={`font-mono font-bold tracking-wider ${
                  usbConnected ? 'border-ok' : 'border-brand'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={handleSyncClick}
              className="inline-flex min-h-[44px] items-center focus-visible:outline-none"
            >
              <CallChip
                icon="search"
                name="SYNC ESP-NOW"
                argument={
                  syncChipStatus === 'running'
                    ? '4 NODES...'
                    : syncChipStatus === 'done'
                      ? 'OK'
                      : 'OFFLINE'
                }
                status={syncChipStatus}
                expectedMs={850}
                size={42}
                radius={0}
                color="var(--text-primary)"
                surfaceColor="var(--bg-canvas)"
                progressColor={signalHex}
                doneColor="var(--status-ok)"
                showTimer={syncChipStatus !== 'idle'}
                className="border-line-strong font-mono"
              />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Matikan suara buzzer' : 'Aktifkan suara buzzer'}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center border border-line-strong bg-canvas px-3 font-mono text-xs text-ink hover:border-ink"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-ok" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-muted" aria-hidden="true" />
              )}
            </button>

            <HoldButton
              doneLabel="DI-RESET"
              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              backgroundColor="var(--bg-canvas)"
              fillColor="var(--status-err)"
              textColor="var(--text-muted)"
              fillTextColor="#ffffff"
              size="md"
              radius={0}
              holdTime={950}
              releaseTime={200}
              wave={false}
              glow={false}
              resetAfter={1100}
              onHold={onResetDemo}
              className="border-line-strong"
            >
              TAHAN RESET
            </HoldButton>
          </div>
        </div>

        {/* Baris 2: Koreografi Demo 5 Menit dengan Stepper Interaktif + TextType Cue Juri */}
        <div className="mt-5 border border-line bg-canvas p-3">
          <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-brand-text">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>KOREOGRAFI DEMO GRAND FINAL (5 MENIT)</span>
            </span>
            <span className="text-muted">KLIK LANGKAH 1–5 ATAU TOMBOL LANJUT</span>
          </div>

          <Stepper
            step={currentStep}
            onStepChange={(next) => onRunDemoStep(next)}
            onFinalStepCompleted={() => onRunDemoStep(1)}
            indicator="numbers"
            orientation="horizontal"
            transition="fade"
            linear={false}
            showFooter
            backButtonText="Sebelumnya"
            nextButtonText="Langkah Berikutnya"
            completeButtonText="Ulangi dari [1]"
            theme={theme}
            accentColor={signalHex}
            frame={false}
            radius={0}
            width="100%"
            className="font-mono"
          >
            {DEMO_STEPS.map((item) => (
              <Step key={item.step} title={item.shortTitle}>
                <div className="border border-line bg-surface px-3.5 py-2.5 font-mono text-xs leading-relaxed text-ink">
                  <TextType
                    key={`${item.step}-${currentStep}`}
                    text={[item.cue]}
                    typingSpeed={14}
                    loop={false}
                    showCursor
                    cursorStyle="block"
                    cursorColor="var(--accent-orange)"
                    prefix={`[${item.step}/5] > `}
                    prefixColor="var(--accent-orange-text)"
                  />
                </div>
              </Step>
            ))}
          </Stepper>
        </div>
      </div>
    </section>
  );
};