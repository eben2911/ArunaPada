import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type StrawberryProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Strawberry (Episode 4) — Buah stroberi gemuk membulat ramah balita.
 */
export const Strawberry: React.FC<StrawberryProps> = ({
  width = 200,
  height = 220,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");

  return (
    <svg
      viewBox="0 0 200 220"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Buah stroberi"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={100}
        cy={200}
        rx={46}
        ry={9}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Badan stroberi gemuk membulat */}
      <path
        d="M 100 58 C 144 58, 162 92, 150 138 C 140 174, 120 194, 100 194 C 80 194, 60 174, 50 138 C 38 92, 56 58, 100 58 Z"
        fill={PALETTE.accents.coralRose}
        {...outlineStd}
      />

      {/* Kilau lembut */}
      <ellipse
        cx={72}
        cy={106}
        rx={8}
        ry={16}
        transform="rotate(-14 72 106)"
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.5}
      />

      {/* Biji stroberi titik kuning pastel */}
      {[
        { cx: 82, cy: 102 },
        { cx: 118, cy: 102 },
        { cx: 100, cy: 120 },
        { cx: 74, cy: 136 },
        { cx: 126, cy: 136 },
        { cx: 90, cy: 156 },
        { cx: 112, cy: 156 },
        { cx: 100, cy: 174 },
      ].map((dot, idx) => (
        <ellipse
          key={idx}
          cx={dot.cx}
          cy={dot.cy}
          rx={3.5}
          ry={5}
          fill={PALETTE.accents.butterYellow}
        />
      ))}

      {/* Tangkai pendek lembut */}
      <path
        d="M 100 56 Q 100 34 110 26"
        fill="none"
        stroke={PALETTE.environment.leafSage}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path
        d="M 100 56 Q 100 34 110 26"
        fill="none"
        stroke={PALETTE.neutral.outlineInk}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.4}
      />

      {/* Mahkota daun stroberi membulat */}
      <path
        d="M 100 52 C 84 44, 62 48, 56 64 C 70 72, 82 68, 90 64 C 92 78, 108 78, 110 64 C 118 68, 130 72, 144 64 C 138 48, 116 44, 100 52 Z"
        fill={PALETTE.environment.leafSage}
        {...outlineStd}
      />
    </svg>
  );
};
