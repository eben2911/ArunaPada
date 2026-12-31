import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE } from "../../design/palette";

export type GentleWiggleProps = {
  /** Aktifkan goyangan halus ±4° dan aura pastel lembut */
  active: boolean;
  /** Frame lokal sejak efek aktif (default memakai frame global) */
  localFrame?: number;
  /** Total durasi fase aktif untuk fade-out aura yang halus */
  durationInFrames?: number;
  /** Warna aura pastel lembut di belakang objek */
  auraColor?: string;
  /** Ukuran diameter aura lembut (px) */
  auraSize?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/**
 * GentleWiggle — Pembungkus animasi goyang halus (±4 derajat) dan aura pastel
 * lembut pada objek target selama jeda interaktif 3 detik, memberi petunjuk
 * visual tenang bagi balita tanpa kilatan tajam.
 */
export const GentleWiggle: React.FC<GentleWiggleProps> = ({
  active,
  localFrame,
  durationInFrames = 90,
  auraColor = PALETTE.environment.sunlightButter,
  auraSize = 270,
  children,
  style,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!active) {
    return (
      <div
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          ...style,
        }}
      >
        {children}
      </div>
    );
  }

  const f = Math.max(0, localFrame ?? globalFrame);

  const enter = spring({
    frame: f,
    fps,
    config: { damping: 24, stiffness: 90, mass: 1 },
  });

  const exit = interpolate(
    f,
    [Math.max(0, durationInFrames - 15), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const envelope = enter * exit;
  // Rotasi lembut maksimal ±4 derajat (~1.4 siklus/detik — tenang & tidak mengagetkan)
  const rotateDeg = Math.sin((f / fps) * Math.PI * 2.8) * 4 * envelope;
  const subtleLiftY = -Math.abs(Math.sin((f / fps) * Math.PI * 1.4)) * 5 * envelope;

  // Aura pastel berdenyut pelan di belakang objek
  const auraPulse = Math.sin((f / fps) * Math.PI * 1.5);
  const auraScale = interpolate(auraPulse, [-1, 1], [0.95, 1.07]);
  const auraOpacity = interpolate(auraPulse, [-1, 1], [0.22, 0.44]) * envelope;

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      {/* Lingkaran aura pastel lembut di belakang objek */}
      <div
        style={{
          position: "absolute",
          width: auraSize,
          height: auraSize,
          borderRadius: "50%",
          backgroundColor: auraColor,
          opacity: auraOpacity,
          transform: `scale(${auraScale})`,
          pointerEvents: "none",
        }}
      />

      {/* Objek bergoyang halus berporos di bawah-tengah */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          transform: `translateY(${subtleLiftY}px) rotate(${rotateDeg}deg)`,
          transformOrigin: "center 82%",
        }}
      >
        {children}
      </div>
    </div>
  );
};
