import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, STROKE, TYPOGRAPHY } from "../../design/palette";

export type WordBadgeProps = {
  word: string;
  /** Frame lokal sejak badge muncul */
  localFrame?: number;
  /** Durasi tampilan badge untuk fade-out lembut di akhir */
  durationInFrames?: number;
  /** Warna aksen tepi/strip badge (pastel dari palette.ts) */
  accentColor?: string;
  style?: React.CSSProperties;
};

/**
 * WordBadge — Teks 1 kata besar berkontras lembut untuk pengenalan kosakata balita
 * (contoh: "KUCING", "BEBEK", "SAPI", "KATAK").
 * Selalu posisikan di dalam SAFE_AREA 10% agar aman di layar TV dan YouTube.
 */
export const WordBadge: React.FC<WordBadgeProps> = ({
  word,
  localFrame,
  durationInFrames,
  accentColor = PALETTE.accents.butterYellow,
  style,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = localFrame ?? globalFrame;

  const enter = spring({
    frame: f,
    fps,
    config: { damping: 20, stiffness: 110, mass: 0.9 },
  });

  const fadeOut =
    durationInFrames !== undefined
      ? interpolate(
          f,
          [Math.max(0, durationInFrames - 12), durationInFrames],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 1;

  const scale = interpolate(enter, [0, 1], [0.86, 1]);
  const translateY = interpolate(enter, [0, 1], [16, 0]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: PALETTE.neutral.cloudWhite,
        border: `5px solid ${STROKE.color}`,
        boxShadow: `0 8px 0 ${accentColor}`,
        borderRadius: 999,
        padding: "14px 52px",
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize: 64,
        fontWeight: TYPOGRAPHY.weights.bold,
        letterSpacing: "0.06em",
        lineHeight: 1.05,
        color: PALETTE.neutral.outlineInk,
        opacity: enter * fadeOut,
        transform: `translateY(${translateY}px) scale(${scale})`,
        ...style,
      }}
    >
      {word}
    </div>
  );
};
