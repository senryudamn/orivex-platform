import type { AIAlertEvent, RunnerRecord, RunnerStatus, StationCode, StationNode } from '../types/orivex';

export const COURSE_SEQUENCE: StationCode[] = ['START', 'POS31', 'POS32', 'FINISH'];

export const EXPECTED_SEGMENT_SEC: Record<string, number> = {
  'START->POS31': 720,   // 12 menit (tanjakan awal +150m)
  'POS31->POS32': 960,   // 16 menit (punggung bukit +175m)
  'POS32->FINISH': 600,  // 10 menit (turunan cepat -305m)
};

export const INITIAL_STATIONS: StationNode[] = [
  {
    id: 'st-start',
    code: 'START',
    name: 'Gerbang Kaliurang',
    elevationM: 890,
    batteryPct: 98,
    batteryVoltage: 4.16,
    rtcDriftPpm: 1.4,
    lastSyncIso: '2026-12-18T07:00:00+07:00',
    isOnline: true,
    coords: { x: 14, y: 74 },
  },
  {
    id: 'st-31',
    code: 'POS31',
    name: 'Punggung Bukit Plawangan',
    elevationM: 1040,
    batteryPct: 94,
    batteryVoltage: 4.08,
    rtcDriftPpm: 1.7,
    lastSyncIso: '2026-12-18T07:00:00+07:00',
    isOnline: true,
    coords: { x: 40, y: 48 },
  },
  {
    id: 'st-32',
    code: 'POS32',
    name: 'Sadel Hutan Merapi',
    elevationM: 1215,
    batteryPct: 91,
    batteryVoltage: 4.01,
    rtcDriftPpm: 1.9,
    lastSyncIso: '2026-12-18T07:00:00+07:00',
    isOnline: true,
    coords: { x: 69, y: 24 },
  },
  {
    id: 'st-finish',
    code: 'FINISH',
    name: 'Basecamp Readout Finish',
    elevationM: 910,
    batteryPct: 100,
    batteryVoltage: 4.2,
    rtcDriftPpm: 0.8,
    lastSyncIso: '2026-12-18T07:00:00+07:00',
    isOnline: true,
    coords: { x: 87, y: 66 },
  },
];

// Anchor waktu lomba: 08:00:00 WIB (simulasi konsisten untuk demo & screenshot)
export const RACE_BASE_MS = new Date('2026-12-18T08:00:00+07:00').getTime();

const sec = (s: number) => RACE_BASE_MS + s * 1000;

export const INITIAL_RUNNERS: RunnerRecord[] = [
  {
    bib: '01',
    name: 'Raka Pratama',
    club: 'MAPALA UNY',
    tagUid: '04A1B2C301',
    category: 'MEN_ELITE',
    status: 'FINISHED',
    punches: { START: sec(0), POS31: sec(665), POS32: sec(1545), FINISH: sec(2095) },
    anomalyScore: 0.38,
  },
  {
    bib: '02',
    name: 'Nadia Kusuma',
    club: 'PALAPA UII',
    tagUid: '04A1B2C302',
    category: 'WOMEN_ELITE',
    status: 'FINISHED',
    punches: { START: sec(60), POS31: sec(758), POS32: sec(1688), FINISH: sec(2260) },
    anomalyScore: 0.41,
  },
  {
    bib: '03',
    name: 'Dimas Wijaya',
    club: 'MAPAGAMA UGM',
    tagUid: '04A1B2C303',
    category: 'MEN_ELITE',
    status: 'FINISHED',
    punches: { START: sec(120), POS31: sec(830), POS32: sec(1785), FINISH: sec(2375) },
    anomalyScore: 0.43,
  },
  {
    bib: '04',
    name: 'Siti Rahmawati',
    club: 'WANADRI JOGJA',
    tagUid: '04A1B2C304',
    category: 'WOMEN_ELITE',
    status: 'FINISHED',
    punches: { START: sec(180), POS31: sec(925), POS32: sec(1910), FINISH: sec(2530) },
    anomalyScore: 0.44,
  },
  {
    bib: '05',
    name: 'Fajar Nugroho',
    club: 'FONI DIY',
    tagUid: '04A1B2C305',
    category: 'MEN_ELITE',
    status: 'FINISHED',
    punches: { START: sec(240), POS31: sec(990), POS32: sec(2015), FINISH: sec(2655) },
    anomalyScore: 0.46,
  },
  {
    bib: '06',
    name: 'Alya Putri',
    club: 'MAPALA UPNVY',
    tagUid: '04A1B2C306',
    category: 'MAPALA_OPEN',
    status: 'FINISHED',
    punches: { START: sec(300), POS31: sec(1090), POS32: sec(2165), FINISH: sec(2840) },
    anomalyScore: 0.49,
  },
  {
    bib: '07',
    name: 'Bima Santoso',
    club: 'KPA MERAPI',
    tagUid: '04A1B2C307',
    category: 'MAPALA_OPEN',
    status: 'SAR_ALERT',
    punches: { START: sec(360), POS31: sec(1140) },
    anomalyScore: 0.81,
    flaggedSegment: 'POS31->POS32',
  },
  {
    bib: '08',
    name: 'Bagas Saputra',
    club: 'ALTI SLEMAN',
    tagUid: '04A1B2C308',
    category: 'MEN_ELITE',
    status: 'RACING',
    punches: { START: sec(1200), POS31: sec(1935), POS32: sec(2890) },
    anomalyScore: 0.42,
  },
  {
    bib: '09',
    name: 'Hendra Gunawan',
    club: 'TRAIL RUN BANTUL',
    tagUid: '04A1B2C309',
    category: 'MAPALA_OPEN',
    status: 'MISSED_PUNCH',
    punches: { START: sec(420), POS32: sec(1740), FINISH: sec(2310) },
    anomalyScore: 0.52,
    flaggedSegment: 'POS31 (TERLEWAT)',
  },
  {
    bib: '10',
    name: 'Larasati Dewi',
    club: 'PALAPA UII',
    tagUid: '04A1B2C310',
    category: 'WOMEN_ELITE',
    status: 'RACING',
    punches: { START: sec(1500), POS31: sec(2255) },
    anomalyScore: 0.45,
  },
  {
    bib: '11',
    name: 'Yoga Mahendra',
    club: 'MAPALA UNY',
    tagUid: '04A1B2C311',
    category: 'MAPALA_OPEN',
    status: 'FINISHED',
    punches: { START: sec(480), POS31: sec(1285), POS32: sec(2340), FINISH: sec(2985) },
    anomalyScore: 0.48,
  },
  {
    bib: '12',
    name: 'Tania Maharani',
    club: 'SISPALA JOGJA',
    tagUid: '04A1B2C312',
    category: 'WOMEN_ELITE',
    status: 'RACING',
    punches: { START: sec(1800), POS31: sec(2530) },
    anomalyScore: 0.43,
  },
];

// ============================================================================
// ISOLATION FOREST 64-TREE ENGINE (Liu, Ting & Zhou, 2012)
// ============================================================================
interface IsolationNode {
  isLeaf: boolean;
  size: number;
  splitAttr?: number;
  splitVal?: number;
  left?: IsolationNode;
  right?: IsolationNode;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function harmonicC(n: number): number {
  if (n <= 1) return 0;
  if (n === 2) return 1;
  return 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n;
}

function buildTree(
  points: [number, number][],
  depth: number,
  maxDepth: number,
  rand: () => number
): IsolationNode {
  if (depth >= maxDepth || points.length <= 1) {
    return { isLeaf: true, size: points.length };
  }

  const attr = rand() < 0.5 ? 0 : 1;
  let minVal = Infinity;
  let maxVal = -Infinity;
  for (const pt of points) {
    if (pt[attr] < minVal) minVal = pt[attr];
    if (pt[attr] > maxVal) maxVal = pt[attr];
  }

  if (maxVal - minVal < 1e-6) {
    return { isLeaf: true, size: points.length };
  }

  const splitVal = minVal + rand() * (maxVal - minVal);
  const leftPts: [number, number][] = [];
  const rightPts: [number, number][] = [];
  for (const pt of points) {
    if (pt[attr] < splitVal) leftPts.push(pt);
    else rightPts.push(pt);
  }

  return {
    isLeaf: false,
    size: points.length,
    splitAttr: attr,
    splitVal,
    left: buildTree(leftPts, depth + 1, maxDepth, rand),
    right: buildTree(rightPts, depth + 1, maxDepth, rand),
  };
}

function pathLength(pt: [number, number], node: IsolationNode, depth: number): number {
  if (node.isLeaf || node.splitAttr === undefined || node.splitVal === undefined) {
    return depth + harmonicC(node.size);
  }
  if (pt[node.splitAttr] < node.splitVal) {
    return node.left ? pathLength(pt, node.left, depth + 1) : depth;
  }
  return node.right ? pathLength(pt, node.right, depth + 1) : depth;
}

export class PaceIsolationForest {
  private trees: IsolationNode[] = [];
  private sampleSize: number;

  constructor(numTrees = 64, sampleSize = 48, seed = 20261218) {
    this.sampleSize = sampleSize;
    const rand = mulberry32(seed);

    // Baseline populasi normal pelari orienteering:
    // Feature 0: rasio waktu tempuh aktual terhadap ekspektasi medan (normal ~0.82 - 1.24)
    // Feature 1: deviasi kelebihan waktu dalam menit (normal ~ -2.5 s.d. +4.0 menit)
    const baseline: [number, number][] = [];
    for (let i = 0; i < 96; i++) {
      const u1 = Math.max(1e-6, rand());
      const u2 = rand();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const ratio = Math.max(0.72, Math.min(1.38, 1.0 + z * 0.11));
      const excessMin = (ratio - 1.0) * 14.5 + (rand() - 0.5) * 1.4;
      baseline.push([ratio, excessMin]);
    }

    const maxDepth = Math.ceil(Math.log2(sampleSize));
    for (let t = 0; t < numTrees; t++) {
      const sub: [number, number][] = [];
      for (let k = 0; k < sampleSize; k++) {
        sub.push(baseline[Math.floor(rand() * baseline.length)]);
      }
      this.trees.push(buildTree(sub, 0, maxDepth, rand));
    }
  }

  public score(elapsedSec: number, expectedSec: number): number {
    const ratio = elapsedSec / Math.max(expectedSec, 60);
    const excessMin = (elapsedSec - expectedSec) / 60;
    const pt: [number, number] = [ratio, excessMin];

    let totalPath = 0;
    for (const tree of this.trees) {
      totalPath += pathLength(pt, tree, 0);
    }
    const avgPath = totalPath / this.trees.length;
    const cNorm = harmonicC(this.sampleSize);
    const rawScore = Math.pow(2, -avgPath / Math.max(cNorm, 1));
    return Number(Math.max(0.15, Math.min(0.98, rawScore)).toFixed(2));
  }
}

export const orivexForest = new PaceIsolationForest(64, 48, 20261218);

// ============================================================================
// ANTI-CHEAT VERIFIER & RUNNER EVALUATION UTILITIES
// ============================================================================
export function getRunnerTotalMs(runner: RunnerRecord): number | null {
  if (runner.punches.START === undefined || runner.punches.FINISH === undefined) return null;
  const diff = runner.punches.FINISH - runner.punches.START;
  return diff >= 0 ? diff : null;
}

export function getSegmentDurationSec(
  runner: RunnerRecord,
  from: StationCode,
  to: StationCode
): number | null {
  const t0 = runner.punches[from];
  const t1 = runner.punches[to];
  if (t0 === undefined || t1 === undefined || t1 < t0) return null;
  return Math.round((t1 - t0) / 1000);
}

export function evaluateRunner(
  runner: RunnerRecord,
  simClockMs: number,
  anomalyThreshold = 0.6
): { status: RunnerStatus; anomalyScore: number; flaggedSegment?: string } {
  const p = runner.punches;

  // 1. Cek Anti-Cheat: jika sudah FINISH tapi ada pos wajib terlewat atau urutan waktu mundur
  if (p.FINISH !== undefined) {
    const missing: StationCode[] = [];
    for (const st of ['START', 'POS31', 'POS32'] as StationCode[]) {
      if (p[st] === undefined) missing.push(st);
    }
    if (missing.length > 0) {
      return {
        status: 'MISSED_PUNCH',
        anomalyScore: 0.52,
        flaggedSegment: `${missing.join(', ')} (TERLEWAT)`,
      };
    }

    const orderValid =
      (p.START as number) <= (p.POS31 as number) &&
      (p.POS31 as number) <= (p.POS32 as number) &&
      (p.POS32 as number) <= (p.FINISH as number);

    if (!orderValid) {
      return {
        status: 'MISSED_PUNCH',
        anomalyScore: 0.68,
        flaggedSegment: 'URUTAN POS TIDAK VALID',
      };
    }

    // Hitung skor maksimum segmen untuk audit kecepatan
    const s1 = orivexForest.score(((p.POS31 as number) - (p.START as number)) / 1000, EXPECTED_SEGMENT_SEC['START->POS31']);
    const s2 = orivexForest.score(((p.POS32 as number) - (p.POS31 as number)) / 1000, EXPECTED_SEGMENT_SEC['POS31->POS32']);
    const s3 = orivexForest.score(((p.FINISH as number) - (p.POS32 as number)) / 1000, EXPECTED_SEGMENT_SEC['POS32->FINISH']);
    return {
      status: 'FINISHED',
      anomalyScore: Math.max(s1, s2, s3),
    };
  }

  // 2. Cek Pelari yang Masih di Lintasan (Open Segment SAR Detection)
  let lastStation: StationCode | null = null;
  let nextStation: StationCode | null = null;
  if (p.POS32 !== undefined) {
    lastStation = 'POS32';
    nextStation = 'FINISH';
  } else if (p.POS31 !== undefined) {
    lastStation = 'POS31';
    nextStation = 'POS32';
  } else if (p.START !== undefined) {
    lastStation = 'START';
    nextStation = 'POS31';
  }

  if (lastStation && nextStation && p[lastStation] !== undefined) {
    const segKey = `${lastStation}->${nextStation}`;
    const expected = EXPECTED_SEGMENT_SEC[segKey] ?? 900;
    const elapsedSec = Math.max(60, (simClockMs - (p[lastStation] as number)) / 1000);
    const score = orivexForest.score(elapsedSec, expected);

    if (elapsedSec > expected * 1.45 && score >= anomalyThreshold) {
      return {
        status: 'SAR_ALERT',
        anomalyScore: score,
        flaggedSegment: segKey,
      };
    }
    return {
      status: 'RACING',
      anomalyScore: score,
    };
  }

  return {
    status: runner.status,
    anomalyScore: runner.anomalyScore,
    flaggedSegment: runner.flaggedSegment,
  };
}

export function buildAlertsFromRunners(
  runners: RunnerRecord[],
  simClockMs: number,
  threshold = 0.6
): AIAlertEvent[] {
  const alerts: AIAlertEvent[] = [];
  for (const r of runners) {
    if (r.status === 'SAR_ALERT' && r.flaggedSegment) {
      const [fromSt] = r.flaggedSegment.split('->') as [StationCode, StationCode];
      const expected = EXPECTED_SEGMENT_SEC[r.flaggedSegment] ?? 960;
      const lastTs = r.punches[fromSt] ?? RACE_BASE_MS;
      const elapsed = Math.max(expected + 600, Math.round((simClockMs - lastTs) / 1000));
      alerts.push({
        id: `sar-${r.bib}`,
        runnerBib: r.bib,
        runnerName: r.name,
        segment: r.flaggedSegment,
        anomalyScore: r.anomalyScore,
        elapsedSec: elapsed,
        expectedSec: expected,
        severity: r.anomalyScore >= Math.max(threshold, 0.72) ? 'CRITICAL_SAR' : 'WARNING',
        createdAt: formatClockWib(simClockMs),
        acknowledged: false,
      });
    }
  }
  return alerts;
}

export function formatDuration(totalSec: number | null): string {
  if (totalSec === null || Number.isNaN(totalSec) || totalSec < 0) return '--:--';
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = Math.floor(totalSec % 60);
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${String(hrs).padStart(2, '0')}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatClockWib(tsMs: number | undefined): string {
  if (tsMs === undefined) return '--:--:--';
  const d = new Date(tsMs);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}