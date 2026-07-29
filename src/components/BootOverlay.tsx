/* BootOverlay — 入场音频解锁覆盖层（jam-stage.md §1）
   全屏固定覆盖层：--bg-void 底 + 噪点 + 扫描线；居中 480px 内容块。
   Logo 像素虫标逐行扫描点亮（8 行 × 60ms）；主按键 1.2s 呼吸脉冲；
   退出时 8 条水平像素条带逐条熄灭（30ms 交错，~240ms）。
   可见性由 store 的 booted 字段控制。 */

import { AnimatePresence, motion } from "framer-motion";
import { useJamStore } from "@/state/jamStore";
import { AmberKey } from "@/components/pixel/AmberKey";

function PixelTrumpetBug() {
  return (
    <motion.svg
      width="76"
      height="40"
      viewBox="0 0 76 40"
      role="img"
      aria-label="吹小号的像素乐手"
      shapeRendering="crispEdges"
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: 0.24, ease: "easeOut" }}
    >
      {/* a restrained, almost glyph-like performer */}
      <g fill="var(--cream-dim)">
        <rect x="8" y="11" width="15" height="3" />
        <rect x="5" y="14" width="21" height="15" />
        <rect x="8" y="29" width="15" height="3" />
        <rect x="23" y="17" width="6" height="9" />
        <rect x="8" y="32" width="3" height="5" />
        <rect x="20" y="32" width="3" height="5" />
      </g>
      <g fill="var(--bg-void)">
        <rect x="11" y="17" width="3" height="3" />
        <rect x="17" y="23" width="3" height="6" />
      </g>
      <rect x="14" y="17" width="3" height="3" fill="var(--cream)" />

      {/* trumpet: one quiet amber line with a small bell */}
      <g fill="var(--amber)">
        <rect x="29" y="20" width="7" height="3" />
        <rect x="36" y="17" width="23" height="3" />
        <rect x="36" y="23" width="23" height="3" />
        <rect x="40" y="20" width="3" height="3" />
        <rect x="47" y="20" width="3" height="3" />
        <rect x="54" y="20" width="3" height="3" />
        <rect x="59" y="14" width="5" height="15" />
        <rect x="64" y="11" width="6" height="21" />
      </g>
    </motion.svg>
  );
}

const STRIPS = 8;

export default function BootOverlay() {
  const booted = useJamStore((s) => s.booted);
  const boot = useJamStore((s) => s.boot);

  return (
    <AnimatePresence>
      {!booted && (
        <motion.div
          key="boot"
          className="fixed inset-0 z-50 overflow-hidden"
          exit={{ transition: { duration: 0.26 } }}
        >
          {/* 8 条水平像素条带 = 覆盖层底色本身；
              退出时逐条熄灭（30ms 交错）露出舞台（jam-stage.md §1） */}
          <div className="pointer-events-none absolute inset-0 z-0 flex flex-col">
            {Array.from({ length: STRIPS }, (_, i) => (
              <motion.div
                key={i}
                className="w-full flex-1"
                style={{ backgroundColor: "var(--bg-void)" }}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.03, delay: i * 0.03 }}
              />
            ))}
          </div>

          {/* 噪点 + 扫描线氛围 */}
          <div className="scanlines pointer-events-none absolute inset-0" />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(rgba(240,200,150,0.04) 1px, transparent 1px)",
              backgroundSize: "4px 4px",
            }}
          />

          {/* 居中 480px 内容块 */}
          <div className="relative z-10 flex h-full w-full items-center justify-center px-6">
            <motion.div
              className="flex w-full max-w-[480px] flex-col items-center gap-10 text-center"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              transition={{ duration: 0.2, delay: 0.2, ease: "easeOut" }}
            >
              <div className="flex flex-col items-center gap-4">
                <PixelTrumpetBug />
        <div className="flex flex-col items-center gap-2">
          <h1
            className="font-pixel text-lg tracking-[2px]"
            style={{ color: "var(--cream)" }}
          >
            INSECTRA
          </h1>
          <p
            className="font-mono-data text-[9px] tracking-[1.5px]"
            style={{ color: "var(--cream-mute)" }}
          >
            By Whycheer
          </p>
        </div>
      </div>

              {/* 主按键：1.2s 呼吸脉冲（阴影亮度 50%↔100%） */}
              <motion.div
                animate={{ opacity: [1, 0.75, 1] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <AmberKey
                  size="lg"
                  className="h-14 w-[260px] font-pixel text-[11px] tracking-[1px]"
                  onClick={() => void boot()}
                >
                  3, 2, 1, LET&apos;S JAM!
                </AmberKey>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
