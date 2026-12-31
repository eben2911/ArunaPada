import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type WatermelonProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Watermelon (Episode 4) — Potongan semangka pastel berbentuk bulan sabit empuk.
 */
export const Watermelon: React.FC<WatermelonProps> = ({
  width = 240,
  height = 190,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");

  return (
    <svg
      viewBox="0 0 240 190"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Potongan semangka"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={120}
        cy={170}
        rx={82}
        ry={10}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Kulit luar hijau semangka */}
      <path
        d="M 28 74 Q 24 64 36 62 L 204 62 Q 216 64 212 74 C 204 132, 166 164, 120 164 C 74 164, 36 132, 28 74 Z"
        fill={PALETTE.environment.leafSage}
        {...outlineStd}
      />

      {/* Lapisan putih tipis di antara kulit dan daging */}
      <path
        d="M 39 70 L 201 70 C 194 120, 160 150, 120 150 C 80 150, 46 120, 39 70 Z"
        fill={PALETTE.neutral.cloudWhite}
      />

      {/* Daging buah semangka merah koral pastel */}
      <path
        d="M 46 68 L 194 68 C 186 112, 156 140, 120 140 C 84 140, 54 112, 46 68 Z"
        fill={PALETTE.accents.coralRose}
      />

      {/* Kilau cahaya lembut */}
      <path
        d="M 64 78 L 176 78"
        fill="none"
        stroke={PALETTE.accents.blushPink}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.65}
      />

      {/* 5 biji bulat lembut */}
      {[
        { cx: 84, cy: 96, rot: -18 },
        { cx: 108, cy: 112, rot: -8 },
        { cx: 120, cy: 92, rot: 0 },
        { cx: 136, cy: 112, rot: 10 },
        { cx: 158, cy: 96, rot: 18 },
      ].map((seed, idx) => (
        <ellipse
          key={idx}
          cx={seed.cx}
          cy={seed.cy}
          rx={4.5}
          ry={7}
          transform={`rotate(${seed.rot} ${seed.cx} ${seed.cy})`}
          fill={PALETTE.character.hairCocoa}
        />
      ))}

      {/* Kontur atas bersih */}
      <path
        d="M 28 74 Q 24 64 36 62 L 204 62 Q 216 64 212 74 C 204 132, 166 164, 120 164 C 74 164, 36 132, 28 74 Z"
        fill="none"
        {...outlineStd}
      />
    </svg>
  );
};
