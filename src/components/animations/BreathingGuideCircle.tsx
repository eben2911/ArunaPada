import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, STROKE, TYPOGRAPHY } from "../../design/palette";
import {
  BREATH_FULL_CYCLE_FRAMES,
  calculateBreathingPhase,
} from "./EmotionMotion";

export type BreathingGuideCircleProps = {
  /** Frame lokal sejak latihan napas dimulai */
  localFrame?: number;
  /** Durasi total tampilan lingkaran napas (mis. 300 frame = 2 siklus penuh) */
  durationInFrames?: number;
  /** Durasi 1 siklus lengkap Tarik + Hembuskan (default 150 frame = 5 detik) */
  cycleFrames?: number;
  style?: React.CSSProperties;
};

/**
 * BreathingGuideCircle — Lingkaran pastel berlapis 3 ring transparan lembut
 * di tengah layar yang membesar pelan 75 frame ("Tarik...") dan mengecil
 * pelan 75 frame ("Hembuskan...") menggunakan fungsi Math.sin yang tenang.
 */
export const BreathingGuideCircle: React.FC<BreathingGuideCircleProps> = ({
  localFrame,
  durationInFrames = BREATH_FULL_CYCLE_FRAMES * 2,
  cycleFrames = BREATH_FULL_CYCLE_FRAMES,
  style,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, localFrame ?? globalFrame);

  const enter = spring({
    frame: f,
    fps,
    config: { damping: 24, stiffness: 80, mass: 1.1 },
  });

  const exit = interpolate(
    f,
    [Math.max(0, durationInFrames - 20), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const phase = calculateBreathingPhase(f, cycleFrames);

  // Skala berlapis tiap ring (ring luar sedikit lebih luas untuk efek tenang yang dalam)
  const outerScale = interpolate(phase.progress01, [0, 1], [0.68, 1.18]);
  const midScale = interpolate(phase.progress01, [0, 1], [0.74, 1.08]);
  const coreScale = interpolate(phase.progress01, [0, 1], [0.84, 1.02]);

  // Transisi opacity teks halus saat pergantian Tarik <-> Hembuskan
  const half = cycleFrames / 2;
  const distFromHalf = Math.min(
    phase.frameInCycle,
    Math.abs(phase.frameInCycle - half),
    cycleFrames - phase.frameInCycle,
  );
  const labelOpacity = interpolate(distFromHalf, [0, 10], [0.25, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const promptText = phase.isInhaling ? "Tarik..." : "Hembuskan...";

  return (
    <div
      style={{
        position: "relative",
        width: 400,
        height: 400,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: enter * exit,
        ...style,
      }}
    >
      {/* Ring 1 (terluar - biru langit lembut transparan) */}
      <div
        style={{
          position: "absolute",
          width: 342,
          height: 342,
          borderRadius: "50%",
          backgroundColor: PALETTE.environment.skyBlue,
          opacity: 0.34,
          transform: `scale(${outerScale})`,
        }}
      />

      {/* Ring 2 (tengah - hijau mint pastel transparan) */}
      <div
        style={{
          position: "absolute",
          width: 282,
          height: 282,
          borderRadius: "50%",
          backgroundColor: PALETTE.accents.mintGreen,
          opacity: 0.44,
          transform: `scale(${midScale})`,
        }}
      />

      {/* Ring 3 (inti - krem awan bersih dengan outline lembut & label ritme) */}
      <div
        style={{
          position: "relative",
          width: 222,
          height: 222,
          borderRadius: "50%",
          backgroundColor: PALETTE.neutral.cloudWhite,
          border: `5px solid ${STROKE.color}`,
          boxShadow: `0 8px 0 ${PALETTE.accents.mintGreen}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${coreScale})`,
          boxSizing: "border-box",
        }}
      >
        <span
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: phase.isInhaling ? 34 : 28,
            fontWeight: TYPOGRAPHY.weights.bold,
            color: PALETTE.neutral.outlineInk,
            letterSpacing: "0.01em",
            opacity: labelOpacity,
          }}
        >
          {promptText}
        </span>
      </div>
    </div>
  );
};
