import React from "react";
import { BRAND_PALETTE } from "../../design/brandTheme";
import { PALETTE, SAFE_AREA, STROKE } from "../../design/palette";
import { S2_TYPOGRAPHY } from "../theme";

export type Season2ProgressDotsProps = {
  /** Jumlah total segmen belajar utama (4 atau 5) */
  total: number;
  /** Jumlah segmen yang sudah selesai (0..total) */
  completed: number;
  /** Warna aksen titik yang menyala */
  activeColor?: string;
  /** Label singkat opsional di samping titik */
  badgeLabel?: string;
};

/**
 * Season2ProgressDots — Indikator progres lembut di sisi kanan atas dinding kosong
 * (tetap di dalam safe-area 10% dan tidak menabrak bingkai awan `PlayroomBg`).
 */
export const Season2ProgressDots: React.FC<Season2ProgressDotsProps> = ({
  total,
  completed,
  activeColor = BRAND_PALETTE.butterSun,
  badgeLabel,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.top + 8,
        right: SAFE_AREA.left + 206,
        zIndex: 12,
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        backgroundColor: PALETTE.neutral.cloudWhite,
        border: `3.5px solid ${STROKE.color}`,
        boxShadow: `0 5px 0 ${PALETTE.neutral.warmSand}`,
        borderRadius: 999,
        padding: "8px 16px",
      }}
    >
      {badgeLabel && (
        <span
          style={{
            fontFamily: S2_TYPOGRAPHY.headingFont,
            fontSize: 18,
            fontWeight: S2_TYPOGRAPHY.weights.bold,
            color: BRAND_PALETTE.cocoaInk,
            marginRight: 2,
          }}
        >
          {badgeLabel}
        </span>
      )}
      {Array.from({ length: total }, (_, idx) => {
        const isLit = idx < completed;
        return (
          <div
            key={idx}
            style={{
              width: 22,
              height: 22,
              borderRadius: "50%",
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
  );
};
