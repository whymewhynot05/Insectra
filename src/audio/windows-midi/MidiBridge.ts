export interface MidiOutputDevice {
  id: string;
  name: string;
  manufacturer?: string;
}

export interface MidiMessage {
  data: readonly number[];
  timestampMs?: number;
}

export interface WindowsMidiBridge {
  readonly kind: "windows-midi-bridge";
  enumerateOutputs(): Promise<MidiOutputDevice[]>;
  openOutput(deviceId: string): Promise<void>;
  send(message: MidiMessage): void;
  closeOutput(): Promise<void>;
}

export type MockMidiLogEntry =
  | { type: "open"; deviceId: string }
  | { type: "close" }
  | { type: "midi"; data: number[]; timestampMs?: number };

export class MockWindowsMidiBridge implements WindowsMidiBridge {
  readonly kind = "windows-midi-bridge" as const;
  readonly log: MockMidiLogEntry[] = [];
  private open = false;
  private readonly devices: MidiOutputDevice[];

  constructor(
    devices: MidiOutputDevice[] = [
      {
        id: "mock-gs-wavetable",
        name: "Microsoft GS Wavetable Synth",
        manufacturer: "Microsoft",
      },
    ]
  ) {
    this.devices = devices;
  }

  async enumerateOutputs(): Promise<MidiOutputDevice[]> {
    return [...this.devices];
  }

  async openOutput(deviceId: string): Promise<void> {
    if (!this.devices.some((device) => device.id === deviceId)) {
      throw new Error(`MIDI output not found: ${deviceId}`);
    }
    this.open = true;
    this.log.push({ type: "open", deviceId });
  }

  send(message: MidiMessage): void {
    if (!this.open) throw new Error("MIDI output is not open");
    this.log.push({
      type: "midi",
      data: [...message.data],
      timestampMs: message.timestampMs,
    });
  }

  async closeOutput(): Promise<void> {
    if (this.open) this.log.push({ type: "close" });
    this.open = false;
  }
}
