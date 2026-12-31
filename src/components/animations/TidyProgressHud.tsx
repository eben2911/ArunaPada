import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, STROKE } from "../../design/palette";

const STAR_SLOTS = [0, 1, 2, 3] as const;

export type TidyProgressHudProps = {
  /** Jumlah mainan yang sudah selesai dibereskan (0..4) */
  completedCount: number;
  /** Frame saat bintang terbaru mulai menyala untuk animasi spring lembut */
  latestLitAtFrame?: number;
  /** Opacity keseluruhan HUD */
  opacity?: number;
  style?: React.CSSProperties;
};

/**
 * TidyProgressHud — 4 ikon bintang pastel di pojok kanan atas (di dalam
 * safe-area 10%) yang menyala lembut satu per satu setiap mainan dibereskan.
 */
export const TidyProgressHud: React.FC<TidyProgressHudProps> = ({
  completedCount,
  latestLitAtFrame = 0,
  opacity = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clampedCount = Math.max(0, Math.min(4, completedCount));

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        backgroundColor: PALETTE.neutral.cloudWhite,
        border: `4px solid ${STROKE.color}`,
        boxShadow: `0 6px 0 ${PALETTE.neutral.warmSand}`,
        borderRadius: 999,
        padding: "10px 18px",
        opacity,
        ...style,
      }}
    >
      {STAR_SLOTS.map((slotIndex) => {
        const isLit = slotIndex < clampedCount;
        const isLatest = isLit && slotIndex === clampedCount - 1;

        const pop = isLatest
          ? spring({
              frame: Math.max(0, frame - latestLitAtFrame),
              fps,
              config: { damping: 18, stiffness: 115, mass: 0.9 },
            })
          : 1;

        const scale = isLatest ? interpolate(pop, [0, 1], [0.6, 1]) : 1;
        const rotateDeg = isLatest ? interpolate(pop, [0, 1], [-16, 0]) : 0;

        return (
          <div
            key={slotIndex}
            style={{
              width: 54,
              height: 54,
              borderRadius: "50%",
              backgroundColor: isLit
                ? PALETTE.environment.sunlightButter
                : PALETTE.neutral.softPaper,
              border: isLit
                ? `3px solid ${STROKE.color}`
                : `3px dashed ${PALETTE.neutral.warmSand}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
            }}
          >
            <svg
              width={36}
              height={36}
              viewBox="0 0 40 40"
              style={{
                transform: `scale(${scale}) rotate(${rotateDeg}deg)`,
              }}
              role="img"
              aria-label={isLit ? "Bintang menyala" : "Bintang belum menyala"}
            >
              {/* Bintang 5 sudut membulat lembut ramah balita */}
              <path
                d="M 20 5 L 24.4 13.8 L 34 15.2 L 27 22 L 28.6 31.6 L 20 27 L 11.4 31.6 L 13 22 L 6 15.2 L 15.6 13.8 Z"
                fill={
                  isLit ? PALETTE.accents.butterYellow : PALETTE.neutral.warmSand
                }
                stroke={isLit ? STROKE.color : PALETTE.neutral.mutedInk}
                strokeWidth={isLit ? 2.8 : 2}
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={isLit ? 1 : 0.45}
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
