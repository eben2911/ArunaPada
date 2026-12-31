import React from "react";
import { BRAND_PALETTE } from "../design/brandTheme";
import { PALETTE, STROKE } from "../design/palette";
import { S2_TYPOGRAPHY } from "../season2/theme";

export type Season3ProgressDotsProps = {
  /** Jumlah total topik utama di episode (4 atau 5) */
  total: number;
  /** Jumlah topik yang sudah dicapai (0..total) */
  completed: number;
  /** Warna pastel untuk titik yang aktif */
  activeColor?: string;
  /** Label singkat tema di sisi kiri deretan titik */
  badgeLabel?: string;
};

/**
 * Season3ProgressDots — Indikator progres lembut di bagian bawah layar,
 * diletakkan rapi di dalam safe-area bawah tepat di atas ruang subtitle
 * sehingga tidak menabrak teks dialog maupun karakter Mila & Bobo.
 */
export const Season3ProgressDots: React.FC<Season3ProgressDotsProps> = ({
  total,
  completed,
  activeColor = BRAND_PALETTE.butterSun,
  badgeLabel,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 122,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 14,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          backgroundColor: "rgba(253, 251, 247, 0.94)",
          border: `3.5px solid ${STROKE.color}`,
          boxShadow: `0 4px 0 ${PALETTE.neutral.warmSand}`,
          borderRadius: 999,
          padding: "7px 18px",
        }}
      >
        {badgeLabel && (
          <span
            style={{
              fontFamily: S2_TYPOGRAPHY.headingFont,
              fontSize: 19,
              fontWeight: S2_TYPOGRAPHY.weights.bold,
              color: BRAND_PALETTE.cocoaInk,
              marginRight: 4,
            }}
          >
            {badgeLabel}
          </span>
        )}
        {Array.from({ length: total }, (_, idx) => {
          const isLit = idx < completed;
          const isCurrent = idx === completed - 1;
          return (
            <div
              key={idx}
              style={{
                width: isCurrent ? 26 : 20,
                height: 20,
                borderRadius: 999,
                backgroundColor: isLit ? activeColor : PALETTE.neutral.softPaper,
                border: isLit
                  ? `3px solid ${STROKE.color}`
                  : `2.5px dashed ${PALETTE.neutral.warmSand}`,
                boxSizing: "border-box",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
