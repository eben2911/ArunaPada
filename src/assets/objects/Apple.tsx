import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type AppleProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Apple (Episode 2 & 4) — Buah apel bulat menggemaskan warna koral pastel.
 */
export const Apple: React.FC<AppleProps> = ({
  width = 200,
  height = 210,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 200 210"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Buah apel"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={100}
        cy={192}
        rx={52}
        ry={10}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Tangkai lembut */}
      <path
        d="M 100 66 Q 98 40 112 28"
        fill="none"
        stroke={PALETTE.character.hairCocoa}
        strokeWidth={10}
        strokeLinecap="round"
      />

      {/* Daun bulat ramah */}
      <path
        d="M 106 48 C 122 28, 152 30, 154 48 C 144 64, 118 64, 106 48 Z"
        fill={PALETTE.environment.leafSage}
        {...outlineStd}
      />
      <path
        d="M 114 48 Q 130 46 144 46"
        fill="none"
        {...outlineSubtle}
        opacity={0.55}
      />

      {/* Buah apel bulat penuh */}
      <path
        d="M 100 72 C 74 58, 36 74, 38 118 C 40 164, 68 186, 92 184 C 97 183, 103 183, 108 184 C 132 186, 160 164, 162 118 C 164 74, 126 58, 100 72 Z"
        fill={PALETTE.accents.coralRose}
        {...outlineStd}
      />

      {/* Cekungan atas tangkai lembut */}
      <path
        d="M 88 76 Q 100 84 112 76"
        fill="none"
        {...outlineSubtle}
      />

      {/* Kilau cahaya lembut */}
      <ellipse
        cx={68}
        cy={106}
        rx={10}
        ry={18}
        transform="rotate(-18 68 106)"
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.55}
      />
      <circle
        cx={62}
        cy={132}
        r={4.5}
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.55}
      />
    </svg>
  );
};
