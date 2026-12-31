import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BRAND_PALETTE } from "../../design/brandTheme";
import { SAFE_AREA } from "../../design/palette";
import { S2_TYPOGRAPHY } from "../theme";

export type SubtitleSoftProps = {
  /** Teks dialog yang sedang diucapkan Mila */
  text: string | null;
  /** Toggle tampilan subtitle ramah mata balita (opsional/toggleable) */
  visible?: boolean;
  /** Frame lokal sejak baris dialog mulai aktif */
  localFrame?: number;
  /** Durasi aktif baris dialog dalam frame */
  durationInFrames?: number;
};

/**
 * SubtitleSoft — Teks subtitle lembut yang opsional/toggleable di bagian bawah
 * dalam safe-area TV/YouTube, menggunakan latar krem pagi transparan lembut
 * dan tipografi Nunito SemiBold cokelat kakao tanpa kontras keras.
 */
export const SubtitleSoft: React.FC<SubtitleSoftProps> = ({
  text,
  visible = true,
  localFrame = 15,
  durationInFrames = 90,
}) => {
  const globalFrame = useCurrentFrame();
  if (!visible || !text || !text.trim()) {
    return null;
  }

  const f = Math.max(0, localFrame ?? globalFrame);
  const fadeIn = interpolate(f, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    f,
    [Math.max(10, durationInFrames - 10), Math.max(11, durationInFrames)],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const opacity = fadeIn * fadeOut;
  if (opacity <= 0.01) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_AREA.left + 80,
        right: SAFE_AREA.left + 80,
        bottom: 36,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 35,
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          backgroundColor: "rgba(255, 248, 238, 0.92)",
          border: `3px solid rgba(92, 71, 66, 0.22)`,
          boxShadow: "0 6px 18px rgba(92, 71, 66, 0.08)",
          borderRadius: 24,
          padding: "12px 30px",
          fontFamily: S2_TYPOGRAPHY.bodyFont,
          fontSize: 30,
          fontWeight: S2_TYPOGRAPHY.weights.bold,
          color: BRAND_PALETTE.cocoaInk,
          textAlign: "center",
          lineHeight: 1.32,
          letterSpacing: "0.01em",
        }}
      >
        {text}
      </div>
    </div>
  );
};
