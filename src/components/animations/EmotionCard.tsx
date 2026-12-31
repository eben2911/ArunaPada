import React from "react";
import {
  SidekickBobo,
  type BoboExpression,
} from "../../assets/characters/SidekickBobo";
import { PALETTE, STROKE, TYPOGRAPHY } from "../../design/palette";

export type EmotionCardProps = {
  /** Ekspresi wajah SidekickBobo yang ditampilkan close-up */
  expression: BoboExpression;
  /** Label kata di bawah wajah ("Senang", "Kaget", "Sedih", "Tenang") */
  label: string;
  /** Warna aksen pastel kartu */
  accentColor: string;
  /** Warna latar saat tersorot */
  highlightFill?: string;
  /** Apakah kartu sedang disorot/terpilih */
  highlighted?: boolean;
  /** Apakah kartu diredupkan (saat jawaban benar sudah terungkap) */
  dimmed?: boolean;
  /** Skala tambahan kartu (misal dari spring jawaban benar) */
  scale?: number;
  width?: number;
  height?: number;
};

/**
 * EmotionCard — Bingkai kartu pastel bulat bersih yang menampilkan close-up
 * wajah `SidekickBobo` dengan ekspresi tertentu dan label kata di bawahnya
 * untuk Segmen 6 (Tinjauan Cepat & Tebakan Terakhir).
 */
export const EmotionCard: React.FC<EmotionCardProps> = ({
  expression,
  label,
  accentColor,
  highlightFill = PALETTE.environment.sunlightButter,
  highlighted = false,
  dimmed = false,
  scale = 1,
  width = 286,
  height = 228,
}) => {
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: highlighted ? highlightFill : PALETTE.neutral.cloudWhite,
        border: `${highlighted ? 5 : 3}px solid ${
          highlighted ? STROKE.color : PALETTE.neutral.warmSand
        }`,
        boxShadow: highlighted ? `0 8px 0 ${accentColor}` : "none",
        borderRadius: 28,
        padding: "12px 14px 10px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: dimmed ? 0.45 : 1,
        transform: `scale(${scale})`,
      }}
    >
      {/* Bingkai lingkaran close-up wajah SidekickBobo */}
      <div
        style={{
          width: 152,
          height: 152,
          borderRadius: "50%",
          backgroundColor: PALETTE.neutral.softPaper,
          border: `3px solid ${PALETTE.neutral.warmSand}`,
          overflow: "hidden",
          position: "relative",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 4,
          }}
        >
          <SidekickBobo
            expression={expression}
            bodyPose="idle"
            width={192}
            height={197}
          />
        </div>
      </div>

      <div
        style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 28,
          fontWeight: TYPOGRAPHY.weights.bold,
          color: PALETTE.neutral.outlineInk,
          letterSpacing: "0.02em",
          lineHeight: 1.1,
        }}
      >
        {label}
      </div>
    </div>
  );
};
