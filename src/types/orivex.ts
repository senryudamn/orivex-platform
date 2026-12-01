export type ThemeMode = 'light' | 'dark';

export type StationCode = 'START' | 'POS31' | 'POS32' | 'FINISH';

export type RunnerStatus = 'RACING' | 'FINISHED' | 'MISSED_PUNCH' | 'SAR_ALERT';

export interface StationNode {
  id: string;
  code: StationCode;
  name: string;
  elevationM: number;
  batteryPct: number;
  batteryVoltage: number;
  rtcDriftPpm: number;
  lastSyncIso: string;
  isOnline: boolean;
  waterproofTestActive?: boolean;
  coords: { x: number; y: number };
}

export interface PunchRecord {
  id: string;
  runnerBib: string;
  tagUid: string;
  stationCode: StationCode;
  timestampMs: number;
  source: 'SIMULATOR' | 'USB_SERIAL' | 'CLOUD_ESP32';
  dualStored: boolean;
}

export interface RunnerRecord {
  bib: string;
  name: string;
  club: string;
  tagUid: string;
  category: 'MEN_ELITE' | 'WOMEN_ELITE' | 'MAPALA_OPEN';
  status: RunnerStatus;
  punches: Partial<Record<StationCode, number>>;
  anomalyScore: number;
  flaggedSegment?: string;
}

export interface AIAlertEvent {
  id: string;
  runnerBib: string;
  runnerName: string;
  segment: string;
  anomalyScore: number;
  elapsedSec: number;
  expectedSec: number;
  severity: 'WARNING' | 'CRITICAL_SAR';
  createdAt: string;
  acknowledged: boolean;
}