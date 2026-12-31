import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BRAND_PALETTE } from "../../design/brandTheme";

export type SoftTransitionProps = {
  /** Durasi total segmen/komponen anak dalam frame */
  durationInFrames: number;
  /** Durasi fade-in lembut di awal (default 18 frame = 0,6 dtk) */
  fadeInFrames?: number;
  /** Durasi fade-out lembut di akhir (default 18 frame = 0,6 dtk) */
  fadeOutFrames?: number;
  /** Aktifkan pergeseran vertikal mikro sangat lembut saat masuk */
  gentleLiftPx?: number;
  /** Warna dasar krem pagi di belakang transisi */
  backdropColor?: string;
  children: React.ReactNode;
};

/**
 * SoftTransition — Pembungkus transisi lembut bergaya low-stimulation
 * (tanpa flash, tanpa potongan keras) antar segmen atau antar episode Season 2.
 */
export const SoftTransition: React.FC<SoftTransitionProps> = ({
  durationInFrames,
  fadeInFrames = 18,
  fadeOutFrames = 18,
  gentleLiftPx = 0,
  backdropColor = BRAND_PALETTE.morningCream,
  children,
}) => {
  const frame = useCurrentFrame();

  const enter =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const exit =
    fadeOutFrames > 0
      ? interpolate(
          frame,
          [Math.max(0, durationInFrames - fadeOutFrames), durationInFrames],
          [1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        )
      : 1;

  const liftY =
    gentleLiftPx > 0
      ? interpolate(enter, [0, 1], [gentleLiftPx, 0])
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: backdropColor }}>
      <AbsoluteFill
        style={{
          opacity: enter * exit,
          transform: liftY !== 0 ? `translateY(${liftY}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
