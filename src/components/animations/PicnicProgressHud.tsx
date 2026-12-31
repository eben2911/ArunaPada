import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, STROKE, TYPOGRAPHY } from "../../design/palette";

const NUMBER_SLOTS: ReadonlyArray<{ num: 1 | 2 | 3 | 4; fill: string }> = [
  { num: 1, fill: PALETTE.accents.blushPink },
  { num: 2, fill: PALETTE.environment.sunlightButter },
  { num: 3, fill: PALETTE.accents.peachApricot },
  { num: 4, fill: PALETTE.accents.mintGreen },
];

export type PicnicProgressHudProps = {
  /** Jumlah putaran buah yang sudah selesai (0..4) */
  completedCount: number;
  /** Frame saat lingkaran angka terbaru menyala untuk animasi spring lembut */
  latestLitAtFrame?: number;
  /** Opacity keseluruhan HUD */
  opacity?: number;
  style?: React.CSSProperties;
};

/**
 * PicnicProgressHud — 4 lingkaran angka pastel (1, 2, 3, 4) di pojok kanan atas
 * (di dalam safe-area 10%) yang menyala lembut satu per satu setelah tiap putaran buah.
 */
export const PicnicProgressHud: React.FC<PicnicProgressHudProps> = ({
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
      {NUMBER_SLOTS.map((slot, idx) => {
        const isLit = idx < clampedCount;
        const isLatest = isLit && idx === clampedCount - 1;

        const pop = isLatest
          ? spring({
              frame: Math.max(0, frame - latestLitAtFrame),
              fps,
              config: { damping: 18, stiffness: 115, mass: 0.9 },
            })
          : 1;

        const scale = isLatest ? interpolate(pop, [0, 1], [0.6, 1]) : 1;

        return (
          <div
            key={slot.num}
            style={{
              width: 54,
              height: 54,
              borderRadius: "50%",
              backgroundColor: isLit ? slot.fill : PALETTE.neutral.softPaper,
              border: isLit
                ? `3px solid ${STROKE.color}`
                : `3px dashed ${PALETTE.neutral.warmSand}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.weights.bold,
              color: isLit
                ? PALETTE.neutral.outlineInk
                : PALETTE.neutral.mutedInk,
              opacity: isLit ? 1 : 0.55,
              transform: `scale(${scale})`,
            }}
          >
            {slot.num}
          </div>
        );
      })}
    </div>
  );
};
