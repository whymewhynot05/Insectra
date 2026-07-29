import { Check, HardDrive, RotateCcw, Settings2, Waves } from "lucide-react";
import { VOICE_MANIFESTS } from "@/content/voices/registry";
import { formatAssetBytes } from "@/content/voices/selectors";
import { useAudioPreferencesStore } from "@/state/audioPreferencesStore";
import { useVisualPreferencesStore } from "@/state/visualPreferencesStore";
import { LEDToggle, PixelKey } from "@/design-system";
import { PixelSlider } from "@/components/pixel/PixelSlider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const INSTALLED_PACKS = [
  ...new Map(
    VOICE_MANIFESTS.filter(
      (voice) => voice.backend === "web-soundfont" && voice.asset
    ).map((voice) => [voice.asset!.url, voice])
  ).values(),
];

export function AudioSettingsDialog() {
  const defaultSoundMode = useAudioPreferencesStore(
    (state) => state.defaultSoundMode
  );
  const preferDedicatedPacks = useAudioPreferencesStore(
    (state) => state.preferDedicatedPacks
  );
  const showVoiceDetails = useAudioPreferencesStore(
    (state) => state.showVoiceDetails
  );
  const setDefaultSoundMode = useAudioPreferencesStore(
    (state) => state.setDefaultSoundMode
  );
  const setPreferDedicatedPacks = useAudioPreferencesStore(
    (state) => state.setPreferDedicatedPacks
  );
  const setShowVoiceDetails = useAudioPreferencesStore(
    (state) => state.setShowVoiceDetails
  );
  const abstractCreatureMode = useVisualPreferencesStore(
    (state) => state.abstractCreatureMode
  );
  const setAbstractCreatureMode = useVisualPreferencesStore(
    (state) => state.setAbstractCreatureMode
  );
  const stageBackdrop = useVisualPreferencesStore((state) => state.stageBackdrop);
  const backdropGridDensity = useVisualPreferencesStore(
    (state) => state.backdropGridDensity
  );
  const backdropBrightness = useVisualPreferencesStore(
    (state) => state.backdropBrightness
  );
  const setStageBackdrop = useVisualPreferencesStore(
    (state) => state.setStageBackdrop
  );
  const setBackdropGridDensity = useVisualPreferencesStore(
    (state) => state.setBackdropGridDensity
  );
  const setBackdropBrightness = useVisualPreferencesStore(
    (state) => state.setBackdropBrightness
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <PixelKey size="sm" aria-label="音频设置" title="音频与 SoundFont 设置">
          <Settings2 className="size-3.5" strokeWidth={1.5} />
          设置
        </PixelKey>
      </DialogTrigger>
      <DialogContent className="max-h-[82vh] max-w-2xl gap-0 overflow-hidden rounded-[2px] border-2 border-line-strong bg-panel p-0 text-cream shadow-[6px_6px_0_rgba(0,0,0,0.62)]">
        <DialogHeader className="border-b border-line px-5 py-4">
          <DialogTitle className="font-pixel text-[12px] tracking-[1px] text-cream">
            AUDIO SETTINGS
          </DialogTitle>
          <DialogDescription className="text-[11px] text-cream-mute">
            管理 Web SoundFont、招募默认值与视觉舒适度。
          </DialogDescription>
        </DialogHeader>

        <div className="grid min-h-0 overflow-y-auto md:grid-cols-[240px_1fr]">
          <section className="border-b border-line p-4 md:border-b-0 md:border-r">
            <div className="font-mono-data text-[9px] uppercase tracking-[1px] text-cream-mute">
              PLAYBACK PATH
            </div>
            <div className="lcd-inset mt-2 p-3">
              <div className="flex items-center gap-2">
                <Waves className="size-4 text-amber" strokeWidth={1.5} />
                <div>
                  <div className="text-[12px] text-cream">Web SoundFont</div>
                  <div className="font-mono-data text-[9px] text-cream-mute">
                    SpessaSynth Worklet · SF2
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 font-mono-data text-[9px] text-signal-good">
                <Check className="size-3" strokeWidth={2} />
                可用 · 失败时自动回退 Insectra Synth
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1.5 text-[11px] text-cream-dim">
                  新招募默认音色
                </div>
                <LEDToggle
                  ariaLabel="新招募默认音色"
                  value={defaultSoundMode}
                  onChange={setDefaultSoundMode}
                  options={[
                    { value: "8bit", label: "8-BIT" },
                    { value: "real", label: "真实" },
                  ]}
                />
              </div>
              <div>
                <div className="mb-1.5 text-[11px] text-cream-dim">
                  真实音色优先级
                </div>
                <LEDToggle
                  ariaLabel="真实音色优先级"
                  value={preferDedicatedPacks ? "dedicated" : "gm"}
                  onChange={(value) =>
                    setPreferDedicatedPacks(value === "dedicated")
                  }
                  options={[
                    { value: "dedicated", label: "专用 HQ" },
                    { value: "gm", label: "通用 GM" },
                  ]}
                />
                <p className="mt-1.5 text-[10px] leading-relaxed text-cream-mute">
                  HQ 优先使用已安装的 FreePats 乐器包；没有专用包时自动使用 GeneralUser GS。
                </p>
              </div>
              <div>
                <div className="mb-1.5 text-[11px] text-cream-dim">
                  招募信息密度
                </div>
                <LEDToggle
                  ariaLabel="招募信息密度"
                  value={showVoiceDetails ? "full" : "compact"}
                  onChange={(value) => setShowVoiceDetails(value === "full")}
                  options={[
                    { value: "full", label: "显示音源" },
                    { value: "compact", label: "精简" },
                  ]}
                />
              </div>
              <div className="border-t border-line pt-4">
                <div className="mb-1.5 text-[11px] text-cream-dim">
                  虫子视觉舒适模式
                </div>
                <LEDToggle
                  ariaLabel="虫子视觉舒适模式"
                  value={abstractCreatureMode ? "abstract" : "detailed"}
                  onChange={(value) =>
                    setAbstractCreatureMode(value === "abstract")
                  }
                  options={[
                    { value: "detailed", label: "具象" },
                    { value: "abstract", label: "抽象舒适" },
                  ]}
                />
                <p className="mt-1.5 text-[10px] leading-relaxed text-cream-mute">
                  抽象舒适模式会把所有虫子替换为无眼睛、触角、足部和节肢轮廓的音乐图腾，适合恐虫症用户。
                </p>
              </div>
              <div className="border-t border-line pt-4">
                <div className="mb-1.5 text-[11px] text-cream-dim">
                  舞台背景
                </div>
                <LEDToggle
                  ariaLabel="舞台背景样式"
                  value={stageBackdrop}
                  onChange={(value) =>
                    setStageBackdrop(value as "grid" | "minimal")
                  }
                  options={[
                    { value: "grid", label: "透视网格" },
                    { value: "minimal", label: "简约舞台" },
                  ]}
                />
                <div className="mt-3 space-y-2.5">
                  <label className="block">
                    <span className="flex items-center justify-between font-mono-data text-[9px] uppercase tracking-[0.08em] text-cream-mute">
                      <span>GRID DENSITY</span>
                      <span className="text-cream">{backdropGridDensity}%</span>
                    </span>
                    <PixelSlider
                      className="mt-0.5"
                      min={24}
                      max={88}
                      step={4}
                      ticks={5}
                      value={[backdropGridDensity]}
                      onValueChange={([value]) => setBackdropGridDensity(value)}
                      aria-label="背景网格密度"
                    />
                  </label>
                  <label className="block">
                    <span className="flex items-center justify-between font-mono-data text-[9px] uppercase tracking-[0.08em] text-cream-mute">
                      <span>BACKDROP GLOW</span>
                      <span className="text-cream">{backdropBrightness}%</span>
                    </span>
                    <PixelSlider
                      className="mt-0.5"
                      min={20}
                      max={88}
                      step={4}
                      ticks={5}
                      value={[backdropBrightness]}
                      onValueChange={([value]) => setBackdropBrightness(value)}
                      aria-label="背景亮度"
                    />
                  </label>
                </div>
                <p className="mt-1.5 text-[10px] leading-relaxed text-cream-mute">
                  透视网格强化虫子的前后站位；简约舞台保留舞台唇边和层级锚点，减少视觉信息。
                </p>
              </div>
            </div>

            <PixelKey
              size="sm"
              className="mt-5"
              onClick={() => {
                useAudioPreferencesStore.getState().resetAudioPreferences();
                setAbstractCreatureMode(false);
                setStageBackdrop("grid");
                setBackdropGridDensity(56);
                setBackdropBrightness(48);
              }}
            >
              <RotateCcw className="size-3" strokeWidth={1.5} />
              恢复默认值
            </PixelKey>
          </section>

          <section className="min-w-0 p-4">
            <div className="flex items-center justify-between">
              <div className="font-mono-data text-[9px] uppercase tracking-[1px] text-cream-mute">
                INSTALLED SOUNDFONTS
              </div>
              <span className="font-mono-data text-[9px] text-signal-good">
                {INSTALLED_PACKS.length} PACKS LOCAL
              </span>
            </div>
            <div className="mt-2 border-l border-t border-line">
              {INSTALLED_PACKS.map((voice) => (
                <div
                  key={voice.asset!.url}
                  className="grid grid-cols-[1fr_auto] gap-3 border-b border-r border-line px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <HardDrive
                        className="size-3.5 shrink-0 text-cream-mute"
                        strokeWidth={1.5}
                      />
                      <span className="truncate text-[11px] text-cream">
                        {voice.source === "generaluser-gs"
                          ? "GeneralUser GS"
                          : voice.label.replace(/^WEB · /, "")}
                      </span>
                    </div>
                    <div className="mt-1 truncate font-mono-data text-[8px] text-cream-mute">
                      {voice.asset!.url.replace("/soundfonts/", "")}
                    </div>
                    <div className="mt-1 text-[9px] text-cream-mute">
                      {voice.license.id}
                      {voice.license.attributionRequired ? " · 需署名" : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-data text-[10px] text-cream-dim">
                      {formatAssetBytes(voice.asset?.estimatedBytes)}
                    </div>
                    <div className="mt-1 font-mono-data text-[8px] text-signal-good">
                      已安装
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-cream-mute">
              音源随项目分发并按首次使用加载。大型鼓组不会阻塞首屏；所有来源与许可证见第三方声音清单。
            </p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
