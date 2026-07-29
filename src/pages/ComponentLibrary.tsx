import { useState } from "react";
import { Link } from "react-router";
import { CREATURE_DEFINITIONS } from "@/content/creatures/registry";
import {
  AmberKey,
  BugSprite,
  DataLabel,
  DigitalReadout,
  HairlineSection,
  InsectraPanel,
  LEDToggle,
  PixelKey,
  PixelSelect,
  PixelSlider,
  SectionTitle,
  SegmentMeter,
  StatusLamp,
} from "@/design-system";

function Swatch({ token, value }: { token: string; value: string }) {
  return (
    <div className="flex items-center gap-2 border-t border-line py-2">
      <span className="size-6 border border-line-strong" style={{ background: value }} />
      <span className="min-w-0">
        <span className="block font-mono-data text-[10px] text-cream">{token}</span>
        <span className="block font-mono-data text-[9px] text-cream-mute">{value}</span>
      </span>
    </div>
  );
}

export default function ComponentLibrary() {
  const [mode, setMode] = useState<"jam" | "edit">("jam");
  const [voice, setVoice] = useState<"dedicated" | "gm">("dedicated");
  const [expression, setExpression] = useState(72);

  return (
    <main className="min-h-screen bg-app px-5 py-5 text-cream md:px-8">
      <header className="mx-auto flex max-w-6xl items-end justify-between border-b border-line pb-4">
        <div>
          <DataLabel>INSECTRA DESIGN SYSTEM / v1</DataLabel>
          <h1 className="mt-2 font-pixel text-[16px] tracking-[2px] text-cream">
            COMPONENT LIBRARY
          </h1>
          <p className="mt-2 max-w-2xl text-[12px] text-cream-dim">
            暖暗色 Pixel-Industrial 组件与内容层视觉皮肤。所有生产界面从
            <code className="mx-1 font-mono-data text-amber">@/design-system</code>
            导入。
          </p>
        </div>
        <Link
          to="/"
          className="font-mono-data text-[10px] text-cream-dim underline decoration-line-strong underline-offset-4 hover:text-amber"
        >
          返回舞台
        </Link>
      </header>

      <div className="mx-auto mt-5 grid max-w-6xl gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <InsectraPanel className="h-fit">
          <HairlineSection className="border-t-0">
            <SectionTitle zh="色彩" en="COLOR TOKENS" />
            <div className="mt-2">
              <Swatch token="--bg-void" value="var(--bg-void)" />
              <Swatch token="--bg-panel" value="var(--bg-panel)" />
              <Swatch token="--bg-raised" value="var(--bg-raised)" />
              <Swatch token="--cream" value="var(--cream)" />
              <Swatch token="--amber" value="var(--amber)" />
              <Swatch token="--signal-good" value="var(--signal-good)" />
              <Swatch token="--signal-chaos" value="var(--signal-chaos)" />
            </div>
          </HairlineSection>
        </InsectraPanel>

        <div className="min-w-0 space-y-4">
          <InsectraPanel>
            <HairlineSection className="border-t-0">
              <SectionTitle zh="操作" en="CONTROLS" />
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <PixelKey size="sm">小按键</PixelKey>
                <PixelKey>标准按键</PixelKey>
                <AmberKey>主要动作</AmberKey>
                <PixelKey disabled>禁用</PixelKey>
                <LEDToggle
                  ariaLabel="演示模式"
                  value={mode}
                  onChange={setMode}
                  options={[
                    { value: "jam", label: "JAM" },
                    { value: "edit", label: "EDIT" },
                  ]}
                />
                <div className="w-52">
                  <PixelSelect
                    ariaLabel="演示音色来源"
                    value={voice}
                    onChange={setVoice}
                    options={[
                      { value: "dedicated", label: "专属音源", mono: "HQ" },
                      { value: "gm", label: "通用音源", mono: "GM" },
                    ]}
                  />
                </div>
              </div>
            </HairlineSection>
            <HairlineSection>
              <SectionTitle zh="状态与读数" en="STATUS / READOUT" />
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <DigitalReadout label="BPM" value="128" size="lg" />
                <DigitalReadout label="BAR:BEAT" value="012:03" />
                <StatusLamp state="good" label="STABLE" />
                <StatusLamp state="edge" label="EDGE" />
                <StatusLamp state="chaos" label="CHAOS" />
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                <label className="font-mono-data text-[9px] uppercase text-cream-mute">
                  表现力度 / EXPRESSION {expression}
                  <PixelSlider
                    value={[expression]}
                    min={0}
                    max={100}
                    ticks={6}
                    onValueChange={([next]) => setExpression(next)}
                  />
                </label>
                <div className="flex items-center gap-3 font-mono-data text-[9px] text-cream-mute">
                  LEVEL
                  <SegmentMeter
                    ariaLabel="表现力度"
                    value={expression / 100}
                  />
                </div>
              </div>
            </HairlineSection>
          </InsectraPanel>

          <InsectraPanel>
            <HairlineSection className="border-t-0">
              <SectionTitle
                zh="官方虫子"
                en="CREATURE SKINS"
                right={<DataLabel>{CREATURE_DEFINITIONS.length} REGISTERED</DataLabel>}
              />
              <div className="mt-4 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 xl:grid-cols-4">
                {CREATURE_DEFINITIONS.map((creature) => (
                  <div
                    key={creature.id}
                    className="min-h-24 border-b border-r border-line bg-panel px-3 py-3 hover:bg-raised"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[12px] text-cream">
                        {creature.label}
                      </span>
                      <span className="mt-1 block truncate font-mono-data text-[8px] uppercase text-cream-mute">
                        {creature.id}
                      </span>
                    </span>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {(["标准", "强化", "抽象"] as const).map(
                        (label, variant) => (
                          <div
                            key={label}
                            className="flex flex-col items-center gap-1 border-l border-line pl-1 first:border-l-0 first:pl-0"
                          >
                            <BugSprite
                              species={creature.generatorSpecies}
                              skinId={creature.visualSkinId}
                              variant={variant}
                              size={28}
                              respectComfortMode={false}
                            />
                            <span className="font-mono-data text-[7px] text-cream-mute">
                              {label}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </HairlineSection>
          </InsectraPanel>
        </div>
      </div>
    </main>
  );
}
