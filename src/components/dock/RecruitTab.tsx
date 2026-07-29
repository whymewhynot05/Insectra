import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { LogOut, Plus } from "lucide-react";
import type { CreaturePreset, Species } from "@/engine/types";
import { SOUND_VARIANTS, SPECIES_META } from "@/engine/types";
import { MAX_CREATURES, useJamStore } from "@/state/jamStore";
import { useAudioPreferencesStore } from "@/state/audioPreferencesStore";
import { BugSprite, LEDToggle, PixelKey, SectionTitle } from "@/design-system";
import { cn } from "@/lib/utils";
import { useColorStore } from "@/state/colorStore";
import { setCreatureMixer } from "./storeExt";
import { LAYER_LABELS, STATE_LABELS } from "./labels";
import {
  CREATURE_DEFINITION_BY_ID,
  CREATURE_DEFINITIONS,
} from "@/content/creatures/registry";
import type {
  CreatureDefinition,
  InstrumentRole,
} from "@/content/types";
import { PRODUCT_BAND_PRESETS } from "@/content/bands/registry";
import {
  defaultWebVoiceId,
  voiceQualityLabel,
  voiceShortLabel,
} from "@/content/voices/selectors";

type SoundMode = NonNullable<CreaturePreset["soundMode"]>;
type RecruitFilter = "all" | "foundation" | "harmony" | "frontline";

const FILTER_ROLES: Record<Exclude<RecruitFilter, "all">, InstrumentRole[]> = {
  foundation: ["drum", "percussion", "bass"],
  harmony: ["harmonic-bed", "comping", "riff", "arpeggio"],
  frontline: ["lead", "counterline", "accent", "texture"],
};

const SPECIES_DEFAULTS: Record<
  Species,
  Pick<
    CreaturePreset,
    | "timeFeel"
    | "rhythmStructure"
    | "phraseShape"
    | "primaryInteraction"
    | "secondaryInteraction"
    | "environmentResistance"
    | "baseInfluence"
  >
> = {
  drum: {
    timeFeel: "ahead",
    rhythmStructure: "repetitive",
    phraseShape: "dense",
    primaryInteraction: "persist",
    secondaryInteraction: "respond",
    environmentResistance: 0.4,
    baseInfluence: 0.5,
  },
  bass: {
    timeFeel: "on-beat",
    rhythmStructure: "repetitive",
    phraseShape: "dense",
    primaryInteraction: "follow",
    secondaryInteraction: "persist",
    environmentResistance: 0.3,
    baseInfluence: 0.6,
  },
  chord: {
    timeFeel: "on-beat",
    rhythmStructure: "syncopated",
    phraseShape: "sparse",
    primaryInteraction: "respond",
    secondaryInteraction: "imitate",
    environmentResistance: 0.2,
    baseInfluence: 0.3,
  },
  lead: {
    timeFeel: "swing",
    rhythmStructure: "syncopated",
    phraseShape: "short-fragments",
    primaryInteraction: "respond",
    secondaryInteraction: "interrupt",
    environmentResistance: 0.6,
    baseInfluence: 0.5,
  },
};

const itemMotion = {
  initial: { opacity: 0, y: 5 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.16, ease: "easeOut" as const },
};

function formatDb(db: number): string {
  return db === 0 ? "0dB" : `${db > 0 ? "+" : ""}${db}dB`;
}

function MixerKey({
  label,
  active,
  ledColor,
  title,
  onClick,
}: {
  label: "M" | "S";
  active: boolean;
  ledColor: string;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={title}
      aria-pressed={active}
      title={title}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={cn(
        "inline-flex h-3 items-center gap-0.5 rounded-[2px] border px-1 font-mono-data text-[9px]",
        active
          ? "border-line-strong text-cream"
          : "border-line text-cream-mute hover:text-cream-dim"
      )}
    >
      <span
        className="size-1"
        style={
          active
            ? { backgroundColor: ledColor, boxShadow: `0 0 3px ${ledColor}` }
            : { backgroundColor: "currentColor", opacity: 0.2 }
        }
      />
      {label}
    </button>
  );
}

function resolvedRecruitVoice(
  definition: CreatureDefinition,
  mode: SoundMode,
  preferDedicatedPacks: boolean
): string {
  return mode === "8bit"
    ? "tone:role-fallback"
    : defaultWebVoiceId(definition, preferDedicatedPacks);
}

export function RecruitTab() {
  const creatures = useJamStore((state) => state.creatures);
  const selectedCreatureId = useJamStore((state) => state.selectedCreatureId);
  const stylePosition = useJamStore((state) => state.stylePosition);
  const addCreature = useJamStore((state) => state.addCreature);
  const removeCreature = useJamStore((state) => state.removeCreature);
  const selectCreature = useJamStore((state) => state.selectCreature);
  const colorOverrides = useColorStore((state) => state.overrides);
  const timbre = useAudioPreferencesStore((state) => state.defaultSoundMode);
  const setTimbre = useAudioPreferencesStore(
    (state) => state.setDefaultSoundMode
  );
  const preferDedicatedPacks = useAudioPreferencesStore(
    (state) => state.preferDedicatedPacks
  );
  const showVoiceDetails = useAudioPreferencesStore(
    (state) => state.showVoiceDetails
  );
  const [filter, setFilter] = useState<RecruitFilter>("all");

  const full = creatures.length >= MAX_CREATURES;
  const filteredDefinitions = useMemo(() => {
    const definitions =
      filter === "all"
        ? CREATURE_DEFINITIONS
        : CREATURE_DEFINITIONS.filter((definition) =>
            definition.supportedRoles.some((role) =>
              FILTER_ROLES[filter].includes(role)
            )
          );
    const preferredStyle = stylePosition >= 0.5 ? "bebop" : "rock-punk";
    return [...definitions].sort(
      (a, b) =>
        Number(b.suitableStyles.includes(preferredStyle)) -
        Number(a.suitableStyles.includes(preferredStyle))
    );
  }, [filter, stylePosition]);

  const quickRecruit = (definition: CreatureDefinition) => {
    if (full) return;
    const species = definition.generatorSpecies;
    const count = creatures.filter(
      (creature) => creature.creatureDefinitionId === definition.id
    ).length;
    addCreature({
      name: count === 0 ? definition.label : `${definition.label} ${count + 1}`,
      species,
      creatureDefinitionId: definition.id,
      instrumentRole: definition.defaultRole,
      phraseDialectId: definition.phraseDialectId,
      requestedVoiceId: resolvedRecruitVoice(
        definition,
        timbre,
        preferDedicatedPacks
      ),
      soundVariant:
        SOUND_VARIANTS[species][
          creatures.filter((creature) => creature.species === species).length %
            SOUND_VARIANTS[species].length
        ],
      soundMode: timbre,
      styleLanguage: stylePosition >= 0.5 ? "bebop" : "rock-punk",
      ...SPECIES_DEFAULTS[species],
    });
  };

  const joinBand = (index: number) => {
    const band = PRODUCT_BAND_PRESETS[index];
    const room = Math.max(0, MAX_CREATURES - creatures.length);
    band.creatures.slice(0, room).forEach((preset) => {
      const definition = preset.creatureDefinitionId
        ? CREATURE_DEFINITION_BY_ID.get(preset.creatureDefinitionId)
        : undefined;
      addCreature({
        ...preset,
        soundMode: timbre,
        requestedVoiceId: definition
          ? resolvedRecruitVoice(
              definition,
              timbre,
              preferDedicatedPacks
            )
          : "tone:role-fallback",
      });
    });
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
        <div>
          <div className="text-[10px] text-cream-dim">新成员音色</div>
          <div className="font-mono-data text-[8px] text-cream-mute">
            {timbre === "real"
              ? preferDedicatedPacks
                ? "HQ → GM 自动降级"
                : "GeneralUser GM"
              : "Insectra chip synth"}
          </div>
        </div>
        <LEDToggle<SoundMode>
          ariaLabel="新成员音色"
          value={timbre}
          onChange={setTimbre}
          options={[
            { value: "8bit", label: "8-BIT" },
            { value: "real", label: "真实" },
          ]}
        />
      </div>

      <div className="px-3 pb-1 pt-3">
        <SectionTitle
          zh="在场"
          en="ON STAGE"
          right={
            <span
              className={cn(
                "font-mono-data text-[10px]",
                full ? "text-signal-chaos" : "text-cream-mute"
              )}
            >
              {creatures.length}/{MAX_CREATURES}
              {full ? " · 舞台已满" : ""}
            </span>
          }
        />
      </div>
      <div className="mt-1">
        {creatures.length === 0 && (
          <div className="border-t border-line px-3 py-5 text-center">
            <div className="font-pixel text-[8px] text-cream-mute">
              NO CREATURES ON STAGE
            </div>
            <div className="mt-1.5 text-[11px] text-cream-mute">
              选择完整编制或从虫群中招募
            </div>
          </div>
        )}
        {creatures.map((creature) => {
          const selected = creature.id === selectedCreatureId;
          const muted = creature.muted ?? false;
          const soloed = creature.soloed ?? false;
          return (
            <div
              key={creature.id}
              role="button"
              tabIndex={0}
              onClick={() => selectCreature(selected ? null : creature.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  selectCreature(selected ? null : creature.id);
                }
              }}
              className={cn(
                "flex cursor-pointer items-center gap-2 border-t border-line px-3 py-1.5 hover:bg-raised",
                selected && "bg-raised shadow-[inset_2px_0_0_var(--amber)]",
                creature.state === "exiting" && "opacity-65"
              )}
            >
              <BugSprite
                species={creature.species}
                skinId={creature.creatureDefinitionId}
                size={20}
                accent={colorOverrides[creature.id]}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate font-mono-data text-[11px] text-cream">
                  {creature.name}
                </div>
                <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
                  <span className="truncate font-mono-data text-[8px] text-cream-mute">
                    {creature.soundMode === "real"
                      ? voiceShortLabel(
                          creature.requestedVoiceId ?? "tone:role-fallback"
                        )
                      : creature.soundVariant}
                  </span>
                  <span
                    className="shrink-0 border px-0.5 font-mono-data text-[8px] text-cream-mute"
                    style={{
                      borderColor: `var(${SPECIES_META[creature.species].colorToken})`,
                    }}
                  >
                    {creature.soundMode === "real" ? "REAL" : "8-BIT"}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <div className="flex items-center gap-1.5 font-mono-data text-[9px] text-cream-mute">
                  <span>{STATE_LABELS[creature.state]}</span>
                  <span>{LAYER_LABELS[creature.layer]}</span>
                  <span>{formatDb(creature.volumeDb ?? 0)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MixerKey
                    label="M"
                    active={muted}
                    ledColor="var(--signal-chaos)"
                    title={muted ? `${creature.name} 取消静音` : `${creature.name} 静音`}
                    onClick={() =>
                      setCreatureMixer(creature.id, { muted: !muted })
                    }
                  />
                  <MixerKey
                    label="S"
                    active={soloed}
                    ledColor="var(--amber-hi)"
                    title={soloed ? `${creature.name} 取消独奏` : `${creature.name} 独奏`}
                    onClick={() =>
                      setCreatureMixer(creature.id, { soloed: !soloed })
                    }
                  />
                  <button
                    type="button"
                    aria-label={`${creature.name} 离场`}
                    title="完成当前乐句后离场"
                    disabled={creature.state === "exiting"}
                    onClick={(event) => {
                      event.stopPropagation();
                      removeCreature(creature.id);
                    }}
                    className="flex size-5 items-center justify-center text-cream-mute hover:text-signal-chaos disabled:opacity-40"
                  >
                    <LogOut className="size-3" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 border-t border-line px-3 pb-1 pt-3">
        <SectionTitle
          zh="完整编制"
          en="ENSEMBLES"
          right={
            <span className="font-mono-data text-[8px] text-cream-mute">
              新虫 + 对应音源
            </span>
          }
        />
      </div>
      <div>
        {PRODUCT_BAND_PRESETS.map((band, index) => (
          <motion.div
            key={band.id}
            {...itemMotion}
            className="flex items-center gap-2 border-t border-line px-3 py-2"
          >
            <span
              className="h-11 w-1 shrink-0"
              style={{ backgroundColor: band.accent }}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-[11px] font-medium text-cream">
                  {band.label}
                </span>
                <span className="truncate font-pixel text-[7px] text-cream-mute">
                  {band.labelEn}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1">
                {band.creatures.map((preset, memberIndex) => (
                  <BugSprite
                    key={`${preset.creatureDefinitionId}-${memberIndex}`}
                    species={preset.species}
                    skinId={preset.creatureDefinitionId}
                    size={17}
                  />
                ))}
                <span className="ml-1 truncate text-[9px] text-cream-mute">
                  {band.tagline}
                </span>
              </div>
            </div>
            <PixelKey
              size="sm"
              disabled={full}
              onClick={() => joinBand(index)}
              title={`加入 ${band.label}`}
            >
              <Plus className="size-3" strokeWidth={1.5} />
              加入
            </PixelKey>
          </motion.div>
        ))}
      </div>

      <div className="mt-3 border-t border-line px-3 pb-2 pt-3">
        <SectionTitle
          zh="快速招募"
          en="CREATURE ROSTER"
          right={
            <span className="font-mono-data text-[8px] text-cream-mute">
              {filteredDefinitions.length}/13
            </span>
          }
        />
        <div className="mt-2 overflow-x-auto">
          <LEDToggle<RecruitFilter>
            ariaLabel="快速招募筛选"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "全部" },
              { value: "foundation", label: "骨架" },
              { value: "harmony", label: "和声" },
              { value: "frontline", label: "前景" },
            ]}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 border-l border-t border-line">
        {filteredDefinitions.map((definition) => {
          const voiceId = resolvedRecruitVoice(
            definition,
            timbre,
            preferDedicatedPacks
          );
          return (
            <button
              key={definition.id}
              type="button"
              disabled={full}
              onClick={() => quickRecruit(definition)}
              className="group flex min-h-[76px] cursor-pointer items-center gap-2 border-b border-r border-line px-3 py-2 text-left hover:bg-raised disabled:cursor-not-allowed disabled:opacity-40"
            >
              <BugSprite
                species={definition.generatorSpecies}
                skinId={definition.visualSkinId}
                size={30}
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1">
                  <span className="truncate text-[11px] text-cream">
                    {definition.label}
                  </span>
                  {timbre === "real" && (
                    <span className="border border-line-strong px-0.5 font-mono-data text-[7px] text-amber">
                      {voiceQualityLabel(voiceId)}
                    </span>
                  )}
                </span>
                <span className="mt-1 block truncate font-mono-data text-[8px] text-cream-mute">
                  {definition.defaultRole}
                </span>
                {showVoiceDetails && (
                  <span className="mt-1 block truncate font-mono-data text-[8px] text-cream-dim">
                    {timbre === "real"
                      ? voiceShortLabel(voiceId)
                      : SOUND_VARIANTS[definition.generatorSpecies][0]}
                  </span>
                )}
              </span>
              <Plus
                className="size-3 shrink-0 text-cream-mute group-hover:text-amber"
                strokeWidth={1.5}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default RecruitTab;
