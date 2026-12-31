import React from "react";
import { PALETTE, STROKE, getOutlineProps } from "../../design/palette";

export type BalloonState = "intact" | "popped";

export type BalloonProps = {
  state?: BalloonState;
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Balloon (Episode 5 - Emosi) — Balon pastel ramah anak.
 * Mendukung state 'intact' (utuh melayang) dan 'popped' (letusan lembut tidak tajam).
 */
export const Balloon: React.FC<BalloonProps> = ({
  state = "intact",
  width = 200,
  height = 260,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  if (state === "popped") {
    return (
      <svg
        viewBox="0 0 200 260"
        width={width}
        height={height}
        style={style}
        className={className}
        role="img"
        aria-label="Balon meletus"
      >
        {/* Tali melayang lembut ke bawah */}
        <path
          d="M 100 156 Q 82 184 106 206 Q 124 224 98 246"
          fill="none"
          stroke={STROKE.softColor}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Letusan awan bintang berujung bulat (ramah & tidak tajam) */}
        <path
          d="M 100 38 Q 112 68 142 54 Q 130 82 162 94 Q 132 108 146 134 Q 116 126 100 154 Q 84 126 54 134 Q 68 108 38 94 Q 70 82 58 54 Q 88 68 100 38 Z"
          fill={PALETTE.accents.butterYellow}
          {...outlineStd}
        />

        {/* Pusat letusan pastel koral */}
        <circle
          cx={100}
          cy={96}
          r={24}
          fill={PALETTE.accents.coralRose}
          {...outlineSubtle}
        />

        {/* Serpihan potongan balon bulat kecil ramah */}
        <ellipse
          cx={48}
          cy={48}
          rx={9}
          ry={6}
          transform="rotate(-32 48 48)"
          fill={PALETTE.accents.coralRose}
          {...outlineSubtle}
        />
        <ellipse
          cx={158}
          cy={50}
          rx={8}
          ry={6}
          transform="rotate(28 158 50)"
          fill={PALETTE.accents.coralRose}
          {...outlineSubtle}
        />
        <circle
          cx={40}
          cy={138}
          r={6}
          fill={PALETTE.accents.blushPink}
          {...outlineSubtle}
        />
        <circle
          cx={162}
          cy={136}
          r={7}
          fill={PALETTE.accents.blushPink}
          {...outlineSubtle}
        />
      </svg>
    );
  }

  // state === "intact"
  return (
    <svg
      viewBox="0 0 200 260"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Balon utuh"
    >
      {/* Tali balon melengkung lembut */}
      <path
        d="M 100 174 Q 84 198 106 218 Q 122 232 98 250"
        fill="none"
        stroke={STROKE.softColor}
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* Simpul balon mungil di bawah */}
      <path
        d="M 92 164 L 108 164 L 105 176 Q 100 178 95 176 Z"
        fill={PALETTE.accents.coralRose}
        {...outlineStd}
      />

      {/* Badan balon oval bulat */}
      <path
        d="M 100 26 C 144 26, 166 60, 162 104 C 158 140, 126 164, 100 164 C 74 164, 42 140, 38 104 C 34 60, 56 26, 100 26 Z"
        fill={PALETTE.accents.coralRose}
        {...outlineStd}
      />

      {/* Kilau cahaya lembut */}
      <ellipse
        cx={72}
        cy={68}
        rx={12}
        ry={22}
        transform="rotate(-22 72 68)"
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.62}
      />
      <circle
        cx={62}
        cy={98}
        r={5}
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.62}
      />
    </svg>
  );
};
