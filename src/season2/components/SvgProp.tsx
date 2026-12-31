import React from "react";
import { Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import { PALETTE } from "../../design/palette";

export type SvgPropProps = {
  /** Path relatif di dalam folder public/, mis. "svg/s2/ep1/body-eyes.svg" */
  publicPath: string;
  width?: number;
  height?: number;
  /** Frame lokal kemunculan untuk spring lembut */
  localFrame?: number;
  /** Tampilkan aura pastel halus di belakang properti */
  glowColor?: string;
  /** Skala tambahan (mis. saat sorotan aktif) */
  scale?: number;
  /** Opacity tambahan (0..1) */
  opacity?: number;
  /** Rotasi halus (derajat) */
  rotateDeg?: number;
  style?: React.CSSProperties;
};

/**
 * SvgProp — Komponen loader SVG portabel menggunakan `staticFile()`
 * (100% kompatibel Linux Google Colab tanpa path absolut lokal).
 */
export const SvgProp: React.FC<SvgPropProps> = ({
  publicPath,
  width = 280,
  height = 280,
  localFrame = 30,
  glowColor,
  scale = 1,
  opacity = 1,
  rotateDeg = 0,
  style,
}) => {
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 24, stiffness: 95, mass: 1.0 },
  });

  const resolvedScale = interpolate(enter, [0, 1], [0.84, 1]) * scale;
  const resolvedY = interpolate(enter, [0, 1], [16, 0]);
  const resolvedOpacity = enter * opacity;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: resolvedOpacity,
        transform: `translateY(${resolvedY}px) scale(${resolvedScale}) rotate(${rotateDeg}deg)`,
        ...style,
      }}
    >
      {glowColor && (
        <div
          style={{
            position: "absolute",
            width: Math.round(width * 0.96),
            height: Math.round(height * 0.96),
            borderRadius: "50%",
            backgroundColor: glowColor,
            opacity: 0.36,
            filter: "blur(10px)",
            pointerEvents: "none",
          }}
        />
      )}
      <Img
        src={staticFile(publicPath)}
        style={{
          position: "relative",
          width,
          height,
          objectFit: "contain",
        }}
      />
    </div>
  );
};

export const S2_DEFAULT_PROP_GLOW = PALETTE.environment.sunlightButter;
