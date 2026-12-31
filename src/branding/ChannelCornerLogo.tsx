import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ArunaPadaIcon } from "../assets/branding/ArunaPadaIcon";
import { BRAND_PALETTE, BRAND_TYPOGRAPHY } from "../design/brandTheme";

export type ChannelCornerLogoProps = {
  /** Opacity maksimal saat aktif (default 0.9 agar tenang & low-stimulation) */
  maxOpacity?: number;
  /** Jarak dari tepi kiri video (default 48 px) */
  left?: number;
  /** Jarak dari tepi atas video (default 36 px, bersih di atas jendela & awan) */
  top?: number;
};

/**
 * ChannelCornerLogo — Logo channel "Aruna Pada" di pojok kiri atas
 * yang tampil lembut sepanjang episode utama (otomatis fade-in & fade-out
 * selaras dengan awal dan akhir episode, tanpa mengganggu fokus balita).
 */
export const ChannelCornerLogo: React.FC<ChannelCornerLogoProps> = ({
  maxOpacity = 0.9,
  left = 48,
  top = 36,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 24), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const opacity = fadeIn * fadeOut * maxOpacity;

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        zIndex: 50,
        pointerEvents: "none",
        opacity,
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        backgroundColor: "rgba(255, 248, 238, 0.88)",
        border: "2.5px solid rgba(92, 71, 66, 0.24)",
        borderRadius: 999,
        padding: "6px 18px 6px 8px",
        boxShadow: "0 4px 12px rgba(92, 71, 66, 0.08)",
      }}
    >
      <ArunaPadaIcon showCircleBg size={46} style={{ flexShrink: 0 }} />
      <span
        style={{
          fontFamily: BRAND_TYPOGRAPHY.fontFamily,
          fontSize: 23,
          fontWeight: BRAND_TYPOGRAPHY.weights.bold,
          color: BRAND_PALETTE.cocoaInk,
          letterSpacing: "0.01em",
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        {BRAND_TYPOGRAPHY.channelName}
      </span>
    </div>
  );
};
