export interface MidiChannelAssignment {
  creatureId: string;
  channel0: number;
  program0?: number;
  isPercussion: boolean;
}

const PERCUSSION_CHANNEL = 9;
const MELODIC_CHANNELS = Array.from({ length: 16 }, (_, index) => index).filter(
  (index) => index !== PERCUSSION_CHANNEL
);

export class MidiChannelAllocator {
  private readonly assignments = new Map<string, MidiChannelAssignment>();

  assign(
    creatureId: string,
    options: { program0?: number; isPercussion: boolean }
  ): MidiChannelAssignment {
    const existing = this.assignments.get(creatureId);
    if (
      existing &&
      existing.program0 === options.program0 &&
      existing.isPercussion === options.isPercussion
    ) {
      return existing;
    }
    if (options.isPercussion) {
      const assignment = {
        creatureId,
        channel0: PERCUSSION_CHANNEL,
        isPercussion: true,
      };
      this.assignments.set(creatureId, assignment);
      return assignment;
    }
    const occupied = new Set(
      [...this.assignments.values()]
        .filter((assignment) => !assignment.isPercussion && assignment.creatureId !== creatureId)
        .map((assignment) => assignment.channel0)
    );
    const channel0 = MELODIC_CHANNELS.find((channel) => !occupied.has(channel));
    if (channel0 === undefined) {
      throw new Error("No melodic MIDI channels available");
    }
    const assignment = {
      creatureId,
      channel0,
      program0: options.program0 ?? 0,
      isPercussion: false,
    };
    this.assignments.set(creatureId, assignment);
    return assignment;
  }

  get(creatureId: string): MidiChannelAssignment | undefined {
    return this.assignments.get(creatureId);
  }

  release(creatureId: string): void {
    this.assignments.delete(creatureId);
  }

  clear(): void {
    this.assignments.clear();
  }

  snapshot(): MidiChannelAssignment[] {
    return [...this.assignments.values()].sort((a, b) =>
      a.creatureId.localeCompare(b.creatureId)
    );
  }
}

