import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type BananaProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Banana (Episode 4) — Sisir buah pisang kuning pastel membulat.
 */
export const Banana: React.FC<BananaProps> = ({
  width = 240,
  height = 200,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 240 200"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Buah pisang"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={120}
        cy={178}
        rx={78}
        ry={10}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Pisang belakang */}
      <path
        d="M 164 56 C 174 102, 146 154, 84 166 C 64 170, 56 156, 66 144 C 102 128, 134 94, 146 52 Z"
        fill={PALETTE.environment.sunlightButter}
        {...outlineStd}
      />

      {/* Pisang depan utama */}
      <path
        d="M 176 58 C 194 110, 164 166, 98 176 C 72 180, 62 162, 76 150 C 118 134, 148 96, 154 54 Z"
        fill={PALETTE.accents.butterYellow}
        {...outlineStd}
      />

      {/* Garis lengkung lembut di badan pisang */}
      <path
        d="M 164 84 C 160 122, 136 152, 92 164"
        fill="none"
        stroke={PALETTE.accents.peachApricot}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.55}
      />

      {/* Kilau cahaya lembut */}
      <path
        d="M 150 76 C 142 104, 124 128, 98 144"
        fill="none"
        stroke={PALETTE.neutral.cloudWhite}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.6}
      />

      {/* Ujung bawah pisang lembut */}
      <circle
        cx={71}
        cy={162}
        r={6}
        fill={PALETTE.character.hairCocoa}
        {...outlineSubtle}
      />

      {/* Tangkai atas penyatu pisang */}
      <path
        d="M 146 44 L 176 42 L 178 60 Q 162 66 146 58 Z"
        fill={PALETTE.character.hairCaramel}
        {...outlineStd}
      />
      <ellipse
        cx={161}
        cy={43}
        rx={15}
        ry={6}
        fill={PALETTE.character.hairCocoa}
        {...outlineSubtle}
      />
    </svg>
  );
};
