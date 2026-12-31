import React from "react";
import { PALETTE, STROKE } from "../../design/palette";

export type SoapBubblesProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

type BubbleSpec = {
  cx: number;
  cy: number;
  r: number;
  tint: string;
  accent: string;
};

const BUBBLES: readonly BubbleSpec[] = [
  {
    cx: 96,
    cy: 118,
    r: 52,
    tint: PALETTE.environment.skyHorizon,
    accent: PALETTE.accents.lavenderMist,
  },
  {
    cx: 172,
    cy: 82,
    r: 34,
    tint: PALETTE.accents.blushPink,
    accent: PALETTE.environment.skyBlue,
  },
  {
    cx: 170,
    cy: 164,
    r: 28,
    tint: PALETTE.accents.mintGreen,
    accent: PALETTE.accents.butterYellow,
  },
  {
    cx: 56,
    cy: 56,
    r: 20,
    tint: PALETTE.accents.lavenderMist,
    accent: PALETTE.environment.skyHorizon,
  },
  {
    cx: 118,
    cy: 196,
    r: 16,
    tint: PALETTE.environment.skyBlue,
    accent: PALETTE.accents.blushPink,
  },
];

/**
 * SoapBubbles (Episode 5) — Gugusan gelembung sabun pastel lembut berkilau.
 */
export const SoapBubbles: React.FC<SoapBubblesProps> = ({
  width = 240,
  height = 240,
  style,
  className,
}) => {
  return (
    <svg
      viewBox="0 0 240 240"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Gelembung sabun pastel"
    >
      {BUBBLES.map((b, idx) => (
        <g key={idx}>
          {/* Isi gelembung transparan pastel */}
          <circle cx={b.cx} cy={b.cy} r={b.r} fill={b.tint} opacity={0.48} />
          {/* Pantulan warna pelangi lembut di sisi bawah-kanan */}
          <path
            d={`M ${b.cx + b.r * 0.1} ${b.cy + b.r * 0.68} A ${b.r * 0.72} ${b.r * 0.72} 0 0 0 ${b.cx + b.r * 0.68} ${b.cy + b.r * 0.1}`}
            fill="none"
            stroke={b.accent}
            strokeWidth={Math.max(4, b.r * 0.14)}
            strokeLinecap="round"
            opacity={0.7}
          />
          {/* Kilau cahaya putih awan di kiri-atas */}
          <ellipse
            cx={b.cx - b.r * 0.34}
            cy={b.cy - b.r * 0.34}
            rx={b.r * 0.22}
            ry={b.r * 0.13}
            transform={`rotate(-36 ${b.cx - b.r * 0.34} ${b.cy - b.r * 0.34})`}
            fill={PALETTE.neutral.cloudWhite}
            opacity={0.92}
          />
          <circle
            cx={b.cx - b.r * 0.5}
            cy={b.cy - b.r * 0.08}
            r={Math.max(2.5, b.r * 0.07)}
            fill={PALETTE.neutral.cloudWhite}
            opacity={0.85}
          />
          {/* Garis pinggir gelembung lembut */}
          <circle
            cx={b.cx}
            cy={b.cy}
            r={b.r}
            fill="none"
            stroke={STROKE.softColor}
            strokeWidth={STROKE.width.subtle}
            opacity={0.8}
          />
        </g>
      ))}
    </svg>
  );
};
