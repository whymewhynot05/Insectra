import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Wrench } from "lucide-react";
import type {
  InteractionType,
  PhraseShape,
  RhythmStructure,
  StyleLanguage,
  TimeFeel,
} from "@/engine/types";
import { SOUND_VARIANTS } from "@/engine/types";
import { MAX_CREATURES, useJamStore } from "@/state/jamStore";
import { useAudioPreferencesStore } from "@/state/audioPreferencesStore";
import {
  AmberKey,
  BugSprite,
  LEDToggle,
  PixelSelect,
  PixelSlider,
  SectionTitle,
  SegmentMeter,
} from "@/design-system";
import { cn } from "@/lib/utils";
import { SPECIES_HEX } from "./BugSprite";
import {
  CREATURE_COLOR_SWATCHES,
  useColorStore,
} from "@/state/colorStore";
import {
  INTERACTION_LABELS,
  PHRASE_LABELS,
  RHYTHM_LABELS,
  TIME_FEEL_LABELS,
} from "./labels";
import {
  CREATURE_DEFINITION_BY_ID,
  CREATURE_DEFINITIONS,
} from "@/content/creatures/registry";
import type {
  CreatureDefinitionId,
  InstrumentRole,
} from "@/content/types";
import {
  defaultWebVoiceId,
  formatAssetBytes,
  voiceShortLabel,
  webVoicesForCreature,
} from "@/content/voices/selectors";
import { VOICE_BY_ID } from "@/content/voices/registry";

type SoundMode = "8bit" | "real";

const TIME_FEELS = Object.keys(TIME_FEEL_LABELS) as TimeFeel[];
const RHYTHMS = Object.keys(RHYTHM_LABELS) as RhythmStructure[];
const PHRASES = Object.keys(PHRASE_LABELS) as PhraseShape[];
const INTERACTIONS = Object.keys(INTERACTION_LABELS) as InteractionType[];

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="border-t border-line px-3 py-2">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-cream-dim">
          {label}
        </span>
        {hint && (
          <span className="min-w-0 truncate text-right font-mono-data text-[9px] text-cream-mute">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function DiyTab() {
  const creatures = useJamStore((state) => state.creatures);
  const stylePosition = useJamStore((state) => state.stylePosition);
  const addCreature = useJamStore((state) => state.addCreature);
  const preferredMode = useAudioPreferencesStore(
    (state) => state.defaultSoundMode
  );
  const preferDedicatedPacks = useAudioPreferencesStore(
    (state) => state.preferDedicatedPacks
  );

  const initialDefinition = CREATURE_DEFINITIONS[2];
  const [definitionId, setDefinitionId] =
    useState<CreatureDefinitionId>(initialDefinition.id);
  const [role, setRole] = useState<InstrumentRole>(
    initialDefinition.defaultRole
  );
  const [soundVariant, setSoundVariant] = useState(
    SOUND_VARIANTS[initialDefinition.generatorSpecies][0]
  );
  const [soundMode, setSoundMode] = useState<SoundMode>(preferredMode);
  const [voiceId, setVoiceId] = useState(
    defaultWebVoiceId(initialDefinition, preferDedicatedPacks)
  );
  const [styleLanguage, setStyleLanguage] = useState<StyleLanguage>(
    stylePosition >= 0.5 ? "bebop" : "rock-punk"
  );
  const [timeFeel, setTimeFeel] = useState<TimeFeel>("on-beat");
  const [rhythmStructure, setRhythmStructure] =
    useState<RhythmStructure>("syncopated");
  const [phraseShape, setPhraseShape] = useState<PhraseShape>("short-fragments");
  const [primaryInteraction, setPrimaryInteraction] =
    useState<InteractionType>("respond");
  const [secondaryInteraction, setSecondaryInteraction] =
    useState<InteractionType>("imitate");
  const [resistance, setResistance] = useState(0.45);
  const [bodyVariant, setBodyVariant] = useState(0);
  const [accent, setAccent] = useState(
    SPECIES_HEX[initialDefinition.generatorSpecies]
  );

  const definition =
    CREATURE_DEFINITION_BY_ID.get(definitionId) ?? initialDefinition;
  const voices = useMemo(
    () => webVoicesForCreature(definition),
    [definition]
  );
  const full = creatures.length >= MAX_CREATURES;

  const chooseDefinition = (nextId: CreatureDefinitionId) => {
    const next = CREATURE_DEFINITION_BY_ID.get(nextId);
    if (!next) return;
    setDefinitionId(next.id);
    setRole(next.defaultRole);
    setSoundVariant(SOUND_VARIANTS[next.generatorSpecies][0]);
    setAccent(SPECIES_HEX[next.generatorSpecies]);
    setVoiceId(defaultWebVoiceId(next, preferDedicatedPacks));
  };

  const summary = [
    definition.phraseDialectId,
    role,
    soundMode === "real" ? voiceShortLabel(voiceId) : soundVariant,
    styleLanguage,
    `${primaryInteraction}/${secondaryInteraction}`,
  ].join(" · ");

  const assemble = () => {
    if (full) return;
    const count = creatures.filter(
      (creature) => creature.creatureDefinitionId === definition.id
    ).length;
    const newId = addCreature({
      name: count === 0 ? definition.label : `${definition.label} ${count + 1}`,
      species: definition.generatorSpecies,
      creatureDefinitionId: definition.id,
      instrumentRole: role,
      phraseDialectId: definition.phraseDialectId,
      requestedVoiceId:
        soundMode === "real" ? voiceId : "tone:role-fallback",
      appearanceVariant: bodyVariant as 0 | 1 | 2,
      soundVariant,
      soundMode,
      styleLanguage,
      nativeStyleId: styleLanguage,
      timeFeel,
      rhythmStructure,
      phraseShape,
      primaryInteraction,
      secondaryInteraction,
      environmentResistance: resistance,
      baseInfluence: 0.5,
    });
    if (
      newId &&
      accent !== SPECIES_HEX[definition.generatorSpecies]
    ) {
      useColorStore.getState().setCreatureColor(newId, accent);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <div className="px-3 pb-2 pt-3">
          <SectionTitle
            zh="组装台"
            en="CREATURE ASSEMBLY"
            right={
              <span className="font-mono-data text-[8px] text-cream-mute">
                注册内容驱动
              </span>
            }
          />
          <div className="lcd-inset mt-2 flex items-center gap-3 px-3 py-3">
            <BugSprite
              species={definition.generatorSpecies}
              skinId={definition.visualSkinId}
              variant={bodyVariant}
              accent={accent}
              size={64}
              respectComfortMode={false}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-[13px] text-cream">{definition.label}</span>
                <span className="truncate font-pixel text-[7px] text-cream-mute">
                  {definition.labelEn}
                </span>
              </div>
              <div className="mt-1 font-mono-data text-[9px] text-amber">
                {definition.defaultRole} · {definition.phraseDialectId}
              </div>
              <div className="mt-2 break-words font-mono-data text-[9px] leading-relaxed text-cream-mute">
                {summary}
              </div>
            </div>
          </div>
        </div>

        <Field label="官方虫子" hint="决定造型、可用职能与音色">
          <PixelSelect<CreatureDefinitionId>
            ariaLabel="官方虫子"
            value={definitionId}
            onChange={chooseDefinition}
            options={CREATURE_DEFINITIONS.map((item) => ({
              value: item.id,
              label: item.label,
              mono: item.labelEn,
            }))}
          />
        </Field>

        <Field label="演奏职能" hint={`方言 ${definition.phraseDialectId}`}>
          <PixelSelect<InstrumentRole>
            ariaLabel="演奏职能"
            value={role}
            onChange={setRole}
            options={definition.supportedRoles.map((item) => ({
              value: item,
              label: item,
            }))}
          />
        </Field>

        <Field
          label="音色"
          hint={
            soundMode === "real"
              ? `${voices.length} 个 Web 音色可用`
              : "使用 Insectra 芯片合成"
          }
        >
          <div className="space-y-2">
            <LEDToggle<SoundMode>
              ariaLabel="音色模式"
              value={soundMode}
              onChange={setSoundMode}
              options={[
                { value: "8bit", label: "8-BIT" },
                { value: "real", label: "真实乐器" },
              ]}
            />
            {soundMode === "real" ? (
              <PixelSelect
                ariaLabel="Web SoundFont 音色"
                value={voiceId}
                onChange={setVoiceId}
                options={voices.map((voice) => ({
                  value: voice.id,
                  label: voice.label.replace(/^WEB · /, ""),
                  mono: `${voice.source === "freepats" ? "HQ" : "GM"} · ${formatAssetBytes(voice.asset?.estimatedBytes)}`,
                }))}
              />
            ) : (
              <PixelSelect
                ariaLabel="芯片声音亚型"
                value={soundVariant}
                onChange={setSoundVariant}
                options={SOUND_VARIANTS[definition.generatorSpecies].map(
                  (variant) => ({ value: variant, label: variant })
                )}
              />
            )}
            {soundMode === "real" && (
              <div className="flex items-center justify-between font-mono-data text-[8px] text-cream-mute">
                <span>
                  {VOICE_BY_ID.get(voiceId)?.license.id ?? "BUILTIN"}
                </span>
                <span>首次使用时加载</span>
              </div>
            )}
          </div>
        </Field>

        <Field label="外观变体" hint="标准 / 舞台强化 / 抽象舒适">
          <div className="flex items-center gap-2">
            {[
              { value: 0, label: "标准" },
              { value: 1, label: "强化" },
              { value: 2, label: "抽象" },
            ].map(({ value: variant, label }) => (
              <button
                key={variant}
                type="button"
                aria-label={
                  ["标准造型", "舞台强化造型", "抽象舒适造型"][variant]
                }
                title={
                  ["标准造型", "舞台强化造型", "抽象舒适造型"][variant]
                }
                onClick={() => setBodyVariant(variant)}
                className={cn(
                  "pixel-key flex h-12 w-14 flex-col items-center justify-center gap-0.5 p-0",
                  bodyVariant === variant &&
                    "shadow-[inset_0_0_0_2px_var(--amber),3px_3px_0_rgba(0,0,0,0.55)]"
                )}
              >
                <BugSprite
                  species={definition.generatorSpecies}
                  skinId={definition.visualSkinId}
                  variant={variant}
                  accent={accent}
                  size={24}
                  respectComfortMode={false}
                />
                <span className="font-mono-data text-[7px] text-cream-mute">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </Field>

        <Field label="点缀色" hint="加入后成为身份色">
          <div className="flex flex-wrap gap-1.5">
            {CREATURE_COLOR_SWATCHES.map((color) => (
              <button
                key={color.hex}
                type="button"
                aria-label={`点缀色 ${color.label}`}
                title={color.label}
                onClick={() => setAccent(color.hex)}
                className={cn(
                  "size-6 border-2",
                  accent === color.hex
                    ? "border-amber shadow-[2px_2px_0_rgba(0,0,0,0.55)]"
                    : "border-line-strong"
                )}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </Field>

        <Field label="风格语言" hint="独立于音色">
          <LEDToggle<StyleLanguage>
            ariaLabel="风格语言"
            value={styleLanguage}
            onChange={setStyleLanguage}
            options={[
              { value: "rock-punk", label: "Rock-Punk" },
              { value: "bebop", label: "Bebop" },
            ]}
          />
        </Field>
        <Field label="时间感觉">
          <PixelSelect
            ariaLabel="时间感觉"
            value={timeFeel}
            onChange={setTimeFeel}
            options={TIME_FEELS.map((value) => ({
              value,
              label: TIME_FEEL_LABELS[value],
              mono: value,
            }))}
          />
        </Field>
        <Field label="节奏结构">
          <PixelSelect
            ariaLabel="节奏结构"
            value={rhythmStructure}
            onChange={setRhythmStructure}
            options={RHYTHMS.map((value) => ({
              value,
              label: RHYTHM_LABELS[value],
              mono: value,
            }))}
          />
        </Field>
        <Field label="乐句形态">
          <PixelSelect
            ariaLabel="乐句形态"
            value={phraseShape}
            onChange={setPhraseShape}
            options={PHRASES.map((value) => ({
              value,
              label: PHRASE_LABELS[value],
              mono: value,
            }))}
          />
        </Field>
        <Field label="主互动性格" hint="约占 80%">
          <PixelSelect
            ariaLabel="主互动性格"
            value={primaryInteraction}
            onChange={setPrimaryInteraction}
            options={INTERACTIONS.map((value) => ({
              value,
              label: INTERACTION_LABELS[value],
              mono: value,
            }))}
          />
        </Field>
        <Field label="次互动性格" hint="约占 20%">
          <PixelSelect
            ariaLabel="次互动性格"
            value={secondaryInteraction}
            onChange={setSecondaryInteraction}
            options={INTERACTIONS.map((value) => ({
              value,
              label: INTERACTION_LABELS[value],
              mono: value,
            }))}
          />
        </Field>

        <div className="border-t border-line px-3 py-2">
          <div className="mb-1.5 flex justify-between text-[11px] text-cream-dim">
            <span>环境抵抗力</span>
            <span className="font-mono-data text-[9px] text-cream-mute">
              {resistance.toFixed(2)}
            </span>
          </div>
          <PixelSlider
            aria-label="环境抵抗力"
            min={0}
            max={100}
            value={[Math.round(resistance * 100)]}
            onValueChange={([value]) => setResistance((value ?? 0) / 100)}
          />
          <div className="mt-1 flex justify-center">
            <SegmentMeter
              value={resistance}
              colorMode="level"
              ariaLabel="环境抵抗力"
            />
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-line p-3">
        <AmberKey
          size="lg"
          className="w-full"
          disabled={full}
          title={full ? "舞台已满" : `组装 ${definition.label} 并加入舞台`}
          onClick={assemble}
        >
          <Wrench className="size-4" strokeWidth={1.5} />
          组装 {definition.label}
          {full && (
            <span className="font-mono-data text-[9px]">舞台已满</span>
          )}
        </AmberKey>
      </div>
    </div>
  );
}

export default DiyTab;
