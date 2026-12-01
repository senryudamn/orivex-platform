import type { StationCode } from '../types/orivex';

interface SerialPortInfo {
  usbVendorId?: number;
  usbProductId?: number;
}

interface SerialPortLike {
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  getInfo?: () => SerialPortInfo;
}

interface NavigatorWithSerial extends Navigator {
  serial?: {
    requestPort: () => Promise<SerialPortLike>;
  };
}

export type ParsedSerialEvent =
  | {
      type: 'PUNCH';
      bib: string;
      stationCode: StationCode;
      tagUid: string;
      timestampMs: number;
      raw: string;
    }
  | {
      type: 'SYNC_OK';
      stationCode: StationCode;
      timestampMs: number;
      voltageLabel: string;
      batteryPctLabel: string;
      raw: string;
    }
  | {
      type: 'STATUS';
      raw: string;
    };

const VALID_STATIONS = new Set<StationCode>(['START', 'POS31', 'POS32', 'FINISH']);

function normalizeStation(code: string): StationCode {
  const upper = code.trim().toUpperCase() as StationCode;
  return VALID_STATIONS.has(upper) ? upper : 'POS31';
}

/**
 * Parser baris CSV dari firmware ORIVEX ESP32 (115200 baud):
 * - PUNCH,<bib_atau_AUTO>,<station>,<uid_hex>,<timestamp_ms>
 * - SYNC_OK,<station>,<timestamp_ms>,<volt>,<pct>
 */
export function parseOrivexSerialLine(rawLine: string): ParsedSerialEvent {
  const raw = rawLine.trim();
  const parts = raw.split(',').map((s) => s.trim());

  if (parts[0] === 'PUNCH' && parts.length >= 4) {
    const bib = parts[1] || 'AUTO';
    const stationCode = normalizeStation(parts[2] || 'POS31');
    const tagUid = (parts[3] || 'UNKNOWN').toUpperCase();
    const parsedTs = Number(parts[4]);
    const timestampMs =
      Number.isFinite(parsedTs) && parsedTs > 1_600_000_000_000 ? parsedTs : Date.now();

    return {
      type: 'PUNCH',
      bib,
      stationCode,
      tagUid,
      timestampMs,
      raw,
    };
  }

  if (parts[0] === 'SYNC_OK' && parts.length >= 3) {
    const stationCode = normalizeStation(parts[1] || 'FINISH');
    const parsedTs = Number(parts[2]);
    const timestampMs =
      Number.isFinite(parsedTs) && parsedTs > 1_600_000_000_000 ? parsedTs : Date.now();

    return {
      type: 'SYNC_OK',
      stationCode,
      timestampMs,
      voltageLabel: parts[3] || '4.20V',
      batteryPctLabel: parts[4] || '100%',
      raw,
    };
  }

  return { type: 'STATUS', raw };
}

export function isWebSerialSupported(): boolean {
  return typeof navigator !== 'undefined' && 'serial' in navigator;
}

export class OrivexWebSerial {
  private port: SerialPortLike | null = null;
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private keepReading = false;
  private decoder = new TextDecoder();
  private encoder = new TextEncoder();

  public get isConnected(): boolean {
    return this.port !== null;
  }

  public async connect(handlers: {
    onEvent: (ev: ParsedSerialEvent) => void;
    onDisconnect?: () => void;
    onError?: (msg: string) => void;
    baudRate?: number;
  }): Promise<string> {
    const nav = navigator as NavigatorWithSerial;
    if (!nav.serial) {
      throw new Error(
        'Browser ini tidak mendukung Web Serial API. Gunakan Google Chrome atau Microsoft Edge di laptop.'
      );
    }

    if (this.port) {
      await this.disconnect();
    }

    const port = await nav.serial.requestPort();
    await port.open({ baudRate: handlers.baudRate ?? 115200 });
    this.port = port;
    this.keepReading = true;

    const info = port.getInfo?.();
    const vid = info?.usbVendorId ? info.usbVendorId.toString(16).toUpperCase() : '';
    const portLabel =
      vid === '10C4'
        ? 'ESP-32S (CP2102)'
        : vid === '303A'
          ? 'ESP32-C3 (USB-CDC)'
          : vid === '1A86'
            ? 'ESP32 (CH340)'
            : 'ESP32 USB-C';

    if (port.writable) {
      this.writer = port.writable.getWriter();
    }

    void this.readLoop(handlers);
    return portLabel;
  }

  private async readLoop(handlers: {
    onEvent: (ev: ParsedSerialEvent) => void;
    onDisconnect?: () => void;
    onError?: (msg: string) => void;
  }): Promise<void> {
    if (!this.port?.readable) return;
    let buffer = '';

    try {
      this.reader = this.port.readable.getReader();
      while (this.keepReading) {
        const { value, done } = await this.reader.read();
        if (done) break;
        if (!value) continue;

        buffer += this.decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.length > 0) {
            handlers.onEvent(parseOrivexSerialLine(trimmed));
          }
        }
      }
    } catch (err) {
      if (this.keepReading) {
        const msg = err instanceof Error ? err.message : 'Koneksi USB ESP32 terputus';
        handlers.onError?.(msg);
      }
    } finally {
      try {
        this.reader?.releaseLock();
      } catch {
        // Abaikan jika lock sudah dilepas
      }
      this.reader = null;
      if (this.keepReading) {
        this.port = null;
        this.writer = null;
        handlers.onDisconnect?.();
      }
    }
  }

  public async sendCommand(command: string): Promise<void> {
    if (!this.writer) return;
    const payload = command.endsWith('\n') ? command : `${command}\n`;
    await this.writer.write(this.encoder.encode(payload));
  }

  public async disconnect(): Promise<void> {
    this.keepReading = false;
    try {
      await this.reader?.cancel();
    } catch {
      // Abaikan
    }
    try {
      this.reader?.releaseLock();
    } catch {
      // Abaikan
    }
    try {
      this.writer?.releaseLock();
    } catch {
      // Abaikan
    }
    try {
      await this.port?.close();
    } catch {
      // Abaikan
    }
    this.reader = null;
    this.writer = null;
    this.port = null;
  }
}