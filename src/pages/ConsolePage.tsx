import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Link2, RefreshCw, Usb } from 'lucide-react';
import type {
  AIAlertEvent,
  PunchRecord,
  RunnerRecord,
  StationCode,
  StationNode,
} from '../types/orivex';
import {
  buildAlertsFromRunners,
  evaluateRunner,
  formatClockWib,
  INITIAL_RUNNERS,
  INITIAL_STATIONS,
  RACE_BASE_MS,
} from '../lib/isolationForest';
import {
  acknowledgeAlertCloud,
  fetchRaceState,
  isSupabaseConfigured,
  pushPunchToCloud,
  resetCloudDemoData,
  subscribeRaceRealtime,
  syncStationsCloud,
} from '../lib/supabase';
import {
  isWebSerialSupported,
  OrivexWebSerial,
  type ParsedSerialEvent,
} from '../lib/webSerial';
import { Esp32ConnectionBar } from '../components/console/Esp32ConnectionBar';
import { TopoMapPanel } from '../components/console/TopoMapPanel';
import { AiSafetyPanel } from '../components/console/AiSafetyPanel';
import { LeaderboardTable } from '../components/console/LeaderboardTable';
import { ThermalReceiptCard } from '../components/console/ThermalReceiptCard';

function playPiezoBeep(type: 'OK' | 'ALERT') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = type === 'OK' ? 2700 : 880;
    gain.gain.value = 0.06;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (type === 'OK' ? 0.09 : 0.22));
    setTimeout(() => ctx.close(), 300);
  } catch {
    // Abaikan jika browser memblokir autoplay audio
  }
}

export const ConsolePage: React.FC = () => {
  const [simClockMs, setSimClockMs] = useState<number>(RACE_BASE_MS + 3480_000);
  const [stations, setStations] = useState<StationNode[]>(INITIAL_STATIONS);
  const [runners, setRunners] = useState<RunnerRecord[]>(INITIAL_RUNNERS);
  const [acknowledgedIds, setAcknowledgedIds] = useState<Record<string, boolean>>({});
  const [aiThreshold, setAiThreshold] = useState<number>(0.6);

  const [selectedStation, setSelectedStation] = useState<StationCode>('POS31');
  const [selectedBib, setSelectedBib] = useState<string>('01');
  const [activeDemoStep, setActiveDemoStep] = useState<number | null>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [lastTapFlash, setLastTapFlash] = useState<'NONE' | 'OK' | 'ERR'>('NONE');
  const [oledLines, setOledLines] = useState<[string, string, string]>([
    'ORIVEX POS 31 READY',
    'ESP-NOW SYNC: ±1.7ppm',
    'TAP GELANG 13.56MHZ',
  ]);
  const [serialLogs, setSerialLogs] = useState<string[]>([
    '[08:00:00] BOOT_OK,ESP32-C3+ESP-32S,DS3231,PN532',
    '[08:00:02] ESP_NOW_SYNC,4_NODES,DRIFT_MAX_1.9PPM',
  ]);

  // Koneksi USB-C Web Serial + Pemetaan UID Gelang Fisik
  const serialRef = useRef<OrivexWebSerial>(new OrivexWebSerial());
  const [usbConnected, setUsbConnected] = useState<boolean>(false);
  const [usbPortLabel, setUsbPortLabel] = useState<string>('ESP32 USB-C');
  const [usbNotice, setUsbNotice] = useState<string | null>(null);
  const [unassignedTag, setUnassignedTag] = useState<{
    uid: string;
    stationCode: StationCode;
    timestampMs: number;
  } | null>(null);
  const [bindTargetBib, setBindTargetBib] = useState<string>('08');

  // Koneksi Cloud Supabase
  const [cloudConnected, setCloudConnected] = useState<boolean>(false);
  const [cloudLoading, setCloudLoading] = useState<boolean>(isSupabaseConfigured);
  const [cloudError, setCloudError] = useState<string | null>(null);

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const runnersRef = useRef(runners);
  runnersRef.current = runners;

  // Tutup port serial dengan aman saat pindah halaman
  useEffect(() => {
    const serial = serialRef.current;
    return () => {
      void serial.disconnect();
    };
  }, []);

  // Detak jam simulasi 1 Hz
  useEffect(() => {
    const timer = setInterval(() => {
      setSimClockMs((prev) => prev + 1000);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const appendLog = useCallback((msg: string) => {
    setSerialLogs((prev) => [`[${formatClockWib(Date.now())}] ${msg}`, ...prev].slice(0, 80));
  }, []);

  const loadCloudData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCloudLoading(false);
      setCloudConnected(false);
      return;
    }
    setCloudLoading(true);
    setCloudError(null);
    try {
      const state = await fetchRaceState();
      setStations((prev) =>
        state.stations.map((st) => {
          const old = prev.find((p) => p.code === st.code);
          return { ...st, waterproofTestActive: old?.waterproofTestActive };
        })
      );
      setRunners(state.runners);
      setAcknowledgedIds(state.acknowledgedMap);
      setCloudConnected(state.fromCloud);
      appendLog('SUPABASE_SYNC_OK,LOADED_CLOUD_STATE');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Koneksi Supabase gagal';
      setCloudError(message);
      setCloudConnected(false);
      appendLog(`SUPABASE_FALLBACK_OFFLINE,${message}`);
    } finally {
      setCloudLoading(false);
    }
  }, [appendLog]);

  useEffect(() => {
    void loadCloudData();
    if (!isSupabaseConfigured) return;

    const unsubscribe = subscribeRaceRealtime({
      onStatusChange: (connected) => {
        setCloudConnected(connected);
        if (connected) appendLog('SUPABASE_REALTIME_SUBSCRIBED');
      },
      onPunchReceived: (p) => {
        if (p.source === 'CLOUD_ESP32') {
          setSelectedStation(p.stationCode);
          setSelectedBib(p.runnerBib);
          setLastTapFlash('OK');
          setTimeout(() => setLastTapFlash('NONE'), 1400);
          if (soundEnabledRef.current) playPiezoBeep('OK');
          setOledLines([
            `CLOUD TAP: BIB #${p.runnerBib}`,
            `POS: ${p.stationCode} @ ${formatClockWib(p.timestampMs)}`,
            'SOURCE: ESP32 -> CLOUDFLARE',
          ]);
          appendLog(`CLOUD_ESP32_PUNCH,${p.runnerBib},${p.stationCode},${p.timestampMs}`);
        }
      },
      onDataChanged: () => {
        void loadCloudData();
      },
    });

    return () => unsubscribe();
  }, [loadCloudData, appendLog]);

  const evaluatedRunners = useMemo(() => {
    return runners.map((r) => {
      const res = evaluateRunner(r, simClockMs, aiThreshold);
      return {
        ...r,
        status: res.status,
        anomalyScore: res.anomalyScore,
        flaggedSegment: res.flaggedSegment,
      };
    });
  }, [runners, simClockMs, aiThreshold]);

  const alerts: AIAlertEvent[] = useMemo(() => {
    return buildAlertsFromRunners(evaluatedRunners, simClockMs, aiThreshold).map((al) => ({
      ...al,
      acknowledged: Boolean(acknowledgedIds[al.id]),
    }));
  }, [evaluatedRunners, simClockMs, aiThreshold, acknowledgedIds]);

  const selectedRunner = useMemo(() => {
    return evaluatedRunners.find((r) => r.bib === selectedBib) ?? evaluatedRunners[0];
  }, [evaluatedRunners, selectedBib]);

  // Handler utama penerimaan punch (Simulator, USB Web Serial, dan Cloud)
  const recordPunch = useCallback(
    (
      bib: string,
      stationCode: StationCode,
      source: PunchRecord['source'] = 'SIMULATOR',
      customTsMs?: number
    ) => {
      const ts = customTsMs ?? simClockMs;
      let matchedRunner: RunnerRecord | undefined;

      setRunners((prev) =>
        prev.map((r) => {
          if (r.bib !== bib) return r;
          const updated: RunnerRecord = {
            ...r,
            punches: { ...r.punches, [stationCode]: ts },
          };
          const evalRes = evaluateRunner(updated, ts, aiThreshold);
          matchedRunner = {
            ...updated,
            status: evalRes.status,
            anomalyScore: evalRes.anomalyScore,
            flaggedSegment: evalRes.flaggedSegment,
          };
          return matchedRunner;
        })
      );

      setSelectedStation(stationCode);
      setSelectedBib(bib);

      const isErr =
        matchedRunner?.status === 'MISSED_PUNCH' || matchedRunner?.status === 'SAR_ALERT';
      setLastTapFlash(isErr ? 'ERR' : 'OK');
      setTimeout(() => setLastTapFlash('NONE'), 1400);

      if (soundEnabledRef.current) playPiezoBeep(isErr ? 'ALERT' : 'OK');

      setOledLines([
        `${stationCode} TAP: BIB #${bib}`,
        `WAKTU: ${formatClockWib(ts)} WIB`,
        isErr ? `ALERT: ${matchedRunner?.status}` : `SRC: ${source}`,
      ]);

      appendLog(`PUNCH,${bib},${stationCode},${source},${ts}`);

      if (isSupabaseConfigured && matchedRunner) {
        void pushPunchToCloud({
          bib: matchedRunner.bib,
          tagUid: matchedRunner.tagUid,
          stationCode,
          timestampMs: ts,
          source,
          status: matchedRunner.status,
          anomalyScore: matchedRunner.anomalyScore,
          flaggedSegment: matchedRunner.flaggedSegment,
        }).catch((err) => {
          const msg = err instanceof Error ? err.message : 'Gagal push Supabase';
          appendLog(`CLOUD_PUSH_WARN,${msg}`);
        });
      }
    },
    [simClockMs, aiThreshold, appendLog]
  );

  // Handler event serial masuk dari ESP32 fisik (NodeMCU ESP-32S / ESP32-C3 SuperMini)
  const handleSerialEvent = useCallback(
    (ev: ParsedSerialEvent) => {
      if (ev.type === 'STATUS') {
        appendLog(`ESP32_RAW,${ev.raw}`);
        return;
      }

      if (ev.type === 'SYNC_OK') {
        const nowIso = new Date(ev.timestampMs).toISOString();
        setStations((prev) =>
          prev.map((st) =>
            st.code === ev.stationCode
              ? { ...st, isOnline: true, lastSyncIso: nowIso }
              : st
          )
        );
        setOledLines([
          `HW SYNC OK: ${ev.stationCode}`,
          `JAM: ${formatClockWib(ev.timestampMs)}`,
          `BAT: ${ev.voltageLabel} (${ev.batteryPctLabel})`,
        ]);
        appendLog(`ESP32_SYNC_OK,${ev.stationCode},${ev.voltageLabel},${ev.batteryPctLabel}`);
        return;
      }

      if (ev.type === 'PUNCH') {
        const currentRunners = runnersRef.current;
        const byUid = currentRunners.find(
          (r) => r.tagUid.toUpperCase() === ev.tagUid.toUpperCase()
        );
        const byBib =
          ev.bib !== 'AUTO' ? currentRunners.find((r) => r.bib === ev.bib) : undefined;
        const matched = byUid ?? byBib;

        if (matched) {
          setUnassignedTag(null);
          recordPunch(matched.bib, ev.stationCode, 'USB_SERIAL', ev.timestampMs);
        } else {
          // Gelang RFID fisik baru terdeteksi -> tawarkan 1-klik bind ke pelari demo!
          setUnassignedTag({
            uid: ev.tagUid,
            stationCode: ev.stationCode,
            timestampMs: ev.timestampMs,
          });
          setSelectedStation(ev.stationCode);
          setLastTapFlash('OK');
          setTimeout(() => setLastTapFlash('NONE'), 1200);
          if (soundEnabledRef.current) playPiezoBeep('OK');
          setOledLines([
            `UID BARU: ${ev.tagUid.slice(-8)}`,
            `POS: ${ev.stationCode} (USB-C)`,
            'KLIK PASANGKAN KE BIB',
          ]);
          appendLog(`NEW_TAG_DETECTED,${ev.tagUid},${ev.stationCode}`);
        }
      }
    },
    [appendLog, recordPunch]
  );

  const handleBindPhysicalTag = () => {
    if (!unassignedTag) return;
    const { uid, stationCode, timestampMs } = unassignedTag;

    setRunners((prev) =>
      prev.map((r) => (r.bib === bindTargetBib ? { ...r, tagUid: uid } : r))
    );
    setUnassignedTag(null);
    appendLog(`BIND_TAG_OK,${uid}->BIB_${bindTargetBib}`);

    // Langsung catat tap pertamanya
    setTimeout(() => {
      recordPunch(bindTargetBib, stationCode, 'USB_SERIAL', timestampMs);
    }, 30);
  };

  // Hubungkan / Putuskan kabel USB-C ESP32 via Web Serial API
  const handleConnectUsb = async () => {
    setUsbNotice(null);

    if (usbConnected) {
      await serialRef.current.disconnect();
      setUsbConnected(false);
      appendLog('USB_SERIAL_DISCONNECTED');
      return;
    }

    if (!isWebSerialSupported()) {
      setUsbNotice(
        'Web Serial API hanya didukung di Google Chrome / Microsoft Edge desktop. Anda tetap bisa memakai Simulator Tap & Cloud Realtime.'
      );
      return;
    }

    try {
      const label = await serialRef.current.connect({
        baudRate: 115200,
        onEvent: handleSerialEvent,
        onDisconnect: () => {
          setUsbConnected(false);
          appendLog('USB_SERIAL_PORT_CLOSED');
        },
        onError: (msg) => {
          setUsbNotice(msg);
          appendLog(`USB_SERIAL_ERR,${msg}`);
        },
      });
      setUsbPortLabel(label);
      setUsbConnected(true);
      if (soundEnabled) playPiezoBeep('OK');
      setOledLines([
        `USB TERHUBUNG: ${label}`,
        'BAUDRATE: 115200 CSV',
        'SIAP TERIMA TAP RFID',
      ]);
      appendLog(`USB_SERIAL_CONNECTED,${label},115200`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuka port USB ESP32';
      if (!msg.toLowerCase().includes('no port selected')) {
        setUsbNotice(msg);
      }
      appendLog(`USB_SERIAL_CANCEL,${msg}`);
    }
  };

  const handleSyncEspNow = () => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    setStations((prev) =>
      prev.map((st) => ({
        ...st,
        isOnline: true,
        lastSyncIso: nowIso,
      }))
    );

    // Jika ESP32 tersambung USB-C, kirim perintah SYNC,<epoch_ms> untuk broadcast ESP-NOW!
    if (usbConnected) {
      void serialRef.current.sendCommand(`SYNC,${nowMs}`);
      appendLog(`TX_USB_CMD,SYNC,${nowMs}`);
    }

    setOledLines([
      'ESP-NOW MESH SYNC OK',
      `4/4 NODE @ ${formatClockWib(simClockMs)}`,
      usbConnected ? 'BROADCAST KE C3 AKTIF' : 'OFFLINE MODE: READY',
    ]);
    if (soundEnabled) playPiezoBeep('OK');
    appendLog(`ESP_NOW_SYNC,4_NODES,OFFLINE_OK,${simClockMs}`);

    if (isSupabaseConfigured) {
      void syncStationsCloud(nowIso).catch((err) => {
        appendLog(`CLOUD_SYNC_WARN,${err instanceof Error ? err.message : 'error'}`);
      });
    }
  };

  const handleToggleSprayTest = (code: StationCode) => {
    setStations((prev) =>
      prev.map((s) =>
        s.code === code ? { ...s, waterproofTestActive: !s.waterproofTestActive } : s
      )
    );
    appendLog(`IP67_SPRAY_TEST,${code},RF_13.56MHZ_STABLE`);
  };

  const handleInjectSarAnomaly = () => {
    setSimClockMs((prev) => Math.max(prev, RACE_BASE_MS + 3600_000));
    setRunners((prev) =>
      prev.map((r) =>
        r.bib === '07'
          ? {
              ...r,
              punches: { START: RACE_BASE_MS + 360_000, POS31: RACE_BASE_MS + 1140_000 },
              status: 'SAR_ALERT',
              anomalyScore: 0.84,
              flaggedSegment: 'POS31->POS32',
            }
          : r
      )
    );
    setAcknowledgedIds((prev) => ({ ...prev, 'sar-07': false }));
    setSelectedStation('POS31');
    setSelectedBib('07');
    setLastTapFlash('ERR');
    setTimeout(() => setLastTapFlash('NONE'), 1600);
    if (soundEnabled) playPiezoBeep('ALERT');
    setOledLines([
      'AI SAR ALERT: BIB #07',
      'SEGMEN: POS31 -> POS32',
      'IFOREST SCORE: 0.84',
    ]);
    appendLog('AI_IFOREST_ALERT,07,POS31->POS32,SCORE=0.84,DISPATCH_SAR');
  };

  const handleRunDemoStep = (step: number) => {
    setActiveDemoStep(step);
    if (step === 1) {
      handleSyncEspNow();
    } else if (step === 2) {
      setStations((prev) =>
        prev.map((s) => (s.code === 'POS31' ? { ...s, waterproofTestActive: true } : s))
      );
      recordPunch('08', 'FINISH', 'SIMULATOR', RACE_BASE_MS + 3495_000);
    } else if (step === 3) {
      setSelectedBib('09');
      setSelectedStation('FINISH');
      setLastTapFlash('ERR');
      setTimeout(() => setLastTapFlash('NONE'), 1500);
      if (soundEnabled) playPiezoBeep('ALERT');
      setOledLines([
        'ANTI-CHEAT: BIB #09',
        'POS 31 TERLEWAT (MISS)',
        'STATUS: DNF OTOMATIS',
      ]);
      appendLog('ANTI_CHEAT_VERIFY,09,MISSED_POS31,FLAGGED_DNF');
    } else if (step === 4) {
      handleInjectSarAnomaly();
    } else if (step === 5) {
      setSelectedBib('01');
      setSelectedStation('FINISH');
      appendLog('RECEIPT_READY,01,THERMAL_58MM_PREVIEW');
    }
  };

  const handleResetDemo = () => {
    setStations(INITIAL_STATIONS);
    setRunners(INITIAL_RUNNERS);
    setAcknowledgedIds({});
    setUnassignedTag(null);
    setAiThreshold(0.6);
    setSimClockMs(RACE_BASE_MS + 3480_000);
    setSelectedStation('POS31');
    setSelectedBib('01');
    setActiveDemoStep(1);
    setOledLines([
      'ORIVEX POS 31 READY',
      'ESP-NOW SYNC: ±1.7ppm',
      'TAP GELANG 13.56MHZ',
    ]);
    appendLog('SYSTEM_RESET,DEMO_STATE_RESTORED');

    if (isSupabaseConfigured) {
      void resetCloudDemoData().catch((err) => {
        appendLog(`CLOUD_RESET_WARN,${err instanceof Error ? err.message : 'error'}`);
      });
    }
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    const nextAck = !acknowledgedIds[alertId];
    setAcknowledgedIds((prev) => ({ ...prev, [alertId]: nextAck }));
    appendLog(`SAR_DISPATCH_ACK,${alertId},${nextAck ? 'CONFIRMED' : 'REOPENED'}`);

    const targetAlert = alerts.find((a) => a.id === alertId);
    if (isSupabaseConfigured && targetAlert) {
      void acknowledgeAlertCloud(targetAlert, nextAck).catch((err) => {
        appendLog(`CLOUD_ACK_WARN,${err instanceof Error ? err.message : 'error'}`);
      });
    }
  };

  return (
    <main className="bg-canvas pb-20">
      <Esp32ConnectionBar
        clockLabel={formatClockWib(simClockMs)}
        usbConnected={usbConnected}
        usbPortLabel={usbPortLabel}
        cloudConnected={cloudConnected}
        soundEnabled={soundEnabled}
        activeDemoStep={activeDemoStep}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onConnectUsb={() => void handleConnectUsb()}
        onSyncEspNow={handleSyncEspNow}
        onRunDemoStep={handleRunDemoStep}
        onResetDemo={handleResetDemo}
      />

      {/* Notifikasi USB Serial */}
      {usbNotice && (
        <div className="mx-auto mt-4 max-w-[1440px] px-6 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-brand bg-brand/10 px-4 py-3 font-mono text-xs text-ink">
            <div className="flex items-center gap-2">
              <Usb className="h-4 w-4 shrink-0 text-brand-text" aria-hidden="true" />
              <span>{usbNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setUsbNotice(null)}
              className="min-h-[32px] border border-line-strong px-3 font-bold"
            >
              TUTUP
            </button>
          </div>
        </div>
      )}

      {/* Pita 1-Klik Pasang Gelang RFID Fisik Baru ke Pelari Demo */}
      {unassignedTag && (
        <div className="mx-auto mt-4 max-w-[1440px] px-6 sm:px-10">
          <div className="flex flex-col justify-between gap-3 border-2 border-brand bg-surface p-4 sm:flex-row sm:items-center">
            <div className="font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-brand-text">
                <Link2 className="h-4 w-4" aria-hidden="true" />
                GELANG RFID FISIK BARU TERDETEKSI DI {unassignedTag.stationCode}
              </span>
              <p className="mt-1 text-ink">
                UID: <strong>{unassignedTag.uid}</strong> belum terdaftar. Pilih pelari untuk
                langsung memasangkan gelang fisik ini:
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="bind-bib-select" className="sr-only">
                Pilih pelari tujuan
              </label>
              <select
                id="bind-bib-select"
                value={bindTargetBib}
                onChange={(e) => setBindTargetBib(e.target.value)}
                className="min-h-[40px] border border-line-strong bg-canvas px-3 font-mono text-xs text-ink"
              >
                {runners.map((r) => (
                  <option key={r.bib} value={r.bib}>
                    #{r.bib} - {r.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleBindPhysicalTag}
                className="min-h-[40px] bg-brand px-4 font-mono text-xs font-bold text-[#0B0B0D]"
              >
                PASANGKAN &amp; CATAT TAP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Banner Error Cloud Non-Blocking */}
      {cloudError && (
        <div className="mx-auto mt-4 max-w-[1440px] px-6 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-danger bg-danger/10 px-4 py-3 font-mono text-xs text-danger">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Mode Offline Aktif ({cloudError}). Semua simulasi &amp; USB Serial tetap bekerja
                normal di browser.
              </span>
            </div>
            <button
              type="button"
              onClick={() => void loadCloudData()}
              className="inline-flex min-h-[34px] items-center gap-1.5 border border-danger px-3 font-bold hover:bg-danger hover:text-[#0B0B0D]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>COBA LAGI</span>
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] space-y-6 px-6 pt-6 sm:px-10">
        {cloudLoading ? (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="h-96 animate-pulse border border-line bg-surface xl:col-span-7" />
            <div className="h-96 animate-pulse border border-line bg-surface xl:col-span-5" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <TopoMapPanel
                  stations={stations}
                  runners={evaluatedRunners}
                  selectedStation={selectedStation}
                  onSelectStation={setSelectedStation}
                  onSimulateTap={(bib, st) => recordPunch(bib, st, 'SIMULATOR')}
                  onToggleSprayTest={handleToggleSprayTest}
                  oledLines={oledLines}
                  lastTapFlash={lastTapFlash}
                  hasSarAlert={alerts.length > 0}
                />
              </div>

              <div className="xl:col-span-5">
                <AiSafetyPanel
                  runners={evaluatedRunners}
                  alerts={alerts}
                  threshold={aiThreshold}
                  simClockMs={simClockMs}
                  onThresholdChange={setAiThreshold}
                  onAcknowledgeAlert={handleAcknowledgeAlert}
                  onInjectSarAnomaly={handleInjectSarAnomaly}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-8">
                <LeaderboardTable
                  runners={evaluatedRunners}
                  selectedBib={selectedBib}
                  onSelectRunner={setSelectedBib}
                />
              </div>

              <div className="xl:col-span-4">
                <ThermalReceiptCard runner={selectedRunner} serialLogs={serialLogs} />
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
};