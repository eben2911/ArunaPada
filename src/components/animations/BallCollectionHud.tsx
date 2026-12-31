import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ColorBall, type ColorBallColor } from "../../assets/objects";
import { PALETTE, STROKE } from "../../design/palette";

const SLOT_ORDER: readonly ColorBallColor[] = ["red", "yellow", "blue", "green"];

const SLOT_TINT: Record<ColorBallColor, string> = {
  red: PALETTE.accents.blushPink,
  yellow: PALETTE.environment.sunlightButter,
  blue: PALETTE.environment.skyHorizon,
  green: PALETTE.environment.meadowGreen,
};

export type BallCollectionHudProps = {
  /** Daftar warna bola yang sudah ditemukan sejauh ini */
  collected: readonly ColorBallColor[];
  /** Warna bola yang paling baru masuk (untuk animasi spring lembut) */
  latestColor?: ColorBallColor | null;
  /** Frame saat `latestColor` mulai masuk ke HUD */
  latestCollectedAtFrame?: number;
  /** Opacity keseluruhan HUD (untuk fade-in/out segmen) */
  opacity?: number;
  style?: React.CSSProperties;
};

/**
 * BallCollectionHud — 4 slot lingkaran pastel rapi di pojok kanan atas
 * (di dalam safe-area 10%) yang otomatis terisi satu per satu saat bola
 * Merah, Kuning, Biru, dan Hijau ditemukan.
 */
export const BallCollectionHud: React.FC<BallCollectionHudProps> = ({
  collected,
  latestColor = null,
  latestCollectedAtFrame = 0,
  opacity = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const collectedSet = new Set(collected);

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
      {SLOT_ORDER.map((color) => {
        const isFilled = collectedSet.has(color);
        const isLatest = isFilled && latestColor === color;

        const popProgress = isLatest
          ? spring({
              frame: Math.max(0, frame - latestCollectedAtFrame),
              fps,
              config: { damping: 18, stiffness: 120, mass: 0.9 },
            })
          : 1;

        const ballScale = isLatest
          ? interpolate(popProgress, [0, 1], [0.5, 1])
          : 1;

        return (
          <div
            key={color}
            style={{
              width: 58,
              height: 58,
              borderRadius: "50%",
              backgroundColor: isFilled
                ? SLOT_TINT[color]
                : PALETTE.neutral.softPaper,
              border: isFilled
                ? `3px solid ${STROKE.color}`
                : `3px dashed ${PALETTE.neutral.warmSand}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
            }}
          >
            {isFilled && (
              <div
                style={{
                  transform: `scale(${ballScale})`,
                  opacity: popProgress,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: 2,
                }}
              >
                <ColorBall color={color} width={48} height={48} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
