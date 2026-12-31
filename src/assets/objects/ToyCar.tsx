import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type ToyCarProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * ToyCar (Episode 3) — Mobil mainan membulat ramah balita warna koral pastel.
 */
export const ToyCar: React.FC<ToyCarProps> = ({
  width = 260,
  height = 190,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 260 190"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Mobil mainan"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={130}
        cy={170}
        rx={98}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Badan mobil membulat tanpa sudut tajam */}
      <path
        d="M 38 134 C 30 134, 26 124, 28 112 C 32 94, 46 84, 68 82 C 80 48, 108 38, 142 38 C 176 38, 198 56, 208 82 C 226 86, 236 98, 236 116 C 236 128, 228 136, 214 136 L 46 136 Z"
        fill={PALETTE.accents.coralRose}
        {...outlineStd}
      />

      {/* Kaca jendela belakang & depan lembut */}
      <path
        d="M 80 82 C 88 58, 106 52, 126 52 L 126 82 Z"
        fill={PALETTE.environment.skyHorizon}
        {...outlineSubtle}
      />
      <path
        d="M 138 52 C 162 52, 182 62, 192 82 L 138 82 Z"
        fill={PALETTE.environment.skyHorizon}
        {...outlineSubtle}
      />

      {/* Garis hias kuning lembut di pintu */}
      <line
        x1={56}
        y1={108}
        x2={200}
        y2={108}
        stroke={PALETTE.accents.butterYellow}
        strokeWidth={9}
        strokeLinecap="round"
      />

      {/* Lampu depan bulat manis */}
      <circle
        cx={224}
        cy={106}
        r={11}
        fill={PALETTE.accents.butterYellow}
        {...outlineSubtle}
      />

      {/* Bumper belakang & depan membulat */}
      <rect
        x={22}
        y={122}
        width={22}
        height={14}
        rx={7}
        fill={PALETTE.neutral.softPaper}
        {...outlineSubtle}
      />
      <rect
        x={216}
        y={122}
        width={24}
        height={14}
        rx={7}
        fill={PALETTE.neutral.softPaper}
        {...outlineSubtle}
      />

      {/* Roda belakang & depan empuk */}
      <g id="car-wheels">
        <circle
          cx={80}
          cy={140}
          r={28}
          fill={PALETTE.character.hairCocoa}
          {...outlineStd}
        />
        <circle
          cx={80}
          cy={140}
          r={14}
          fill={PALETTE.neutral.cloudWhite}
          {...outlineSubtle}
        />
        <circle cx={80} cy={140} r={5} fill={PALETTE.accents.butterYellow} />

        <circle
          cx={182}
          cy={140}
          r={28}
          fill={PALETTE.character.hairCocoa}
          {...outlineStd}
        />
        <circle
          cx={182}
          cy={140}
          r={14}
          fill={PALETTE.neutral.cloudWhite}
          {...outlineSubtle}
        />
        <circle cx={182} cy={140} r={5} fill={PALETTE.accents.butterYellow} />
      </g>
    </svg>
  );
};
