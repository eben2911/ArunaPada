import React from "react";
import { AbsoluteFill } from "remotion";
import { ArunaPadaIcon } from "../assets/branding/ArunaPadaIcon";

/**
 * BrandWatermark (150 x 150 px) — Branding Watermark pojok kanan bawah video YouTube.
 * Menggunakan `ArunaPadaIcon` berlatar transparan penuh (`showCircleBg={false}`)
 * untuk diekspor sebagai PNG transparan (`--image-format=png`).
 */
export const BrandWatermark: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ArunaPadaIcon showCircleBg={false} size={142} />
    </AbsoluteFill>
  );
};
