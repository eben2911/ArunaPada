import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type GreenBushProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * GreenBush (Episode 2) — Semak taman hijau pastel bulat dengan bunga mungil.
 */
export const GreenBush: React.FC<GreenBushProps> = ({
  width = 280,
  height = 200,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 280 200"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Semak hijau pastel"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={140}
        cy={178}
        rx={110}
        ry={13}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Siluet utama semak bergumpal lembut */}
      <path
        d="M 52 174 C 24 174, 18 144, 34 124 C 26 96, 52 72, 82 80 C 94 42, 146 32, 174 62 C 204 48, 240 72, 234 106 C 258 116, 260 156, 234 174 Z"
        fill={PALETTE.environment.leafSage}
        {...outlineStd}
      />

      {/* Lapisan depan dedaunan lebih terang lembut */}
      <path
        d="M 64 170 C 48 164, 48 134, 72 126 C 78 96, 118 88, 138 108 C 160 88, 200 100, 204 130 C 224 136, 224 164, 206 170 Z"
        fill={PALETTE.accents.mintGreen}
      />

      {/* Lengkungan detail dedaunan halus */}
      <path
        d="M 96 122 Q 112 110 128 122"
        fill="none"
        {...outlineSubtle}
        opacity={0.45}
      />
      <path
        d="M 160 116 Q 176 106 190 118"
        fill="none"
        {...outlineSubtle}
        opacity={0.45}
      />

      {/* 3 bunga kecil pastel yang ramah mata */}
      {[
        { cx: 88, cy: 138, petal: PALETTE.neutral.cloudWhite },
        { cx: 146, cy: 84, petal: PALETTE.accents.blushPink },
        { cx: 196, cy: 144, petal: PALETTE.neutral.cloudWhite },
      ].map((flower, idx) => (
        <g key={idx} transform={`translate(${flower.cx}, ${flower.cy})`}>
          <circle cx={-8} cy={0} r={7} fill={flower.petal} />
          <circle cx={8} cy={0} r={7} fill={flower.petal} />
          <circle cx={0} cy={-8} r={7} fill={flower.petal} />
          <circle cx={0} cy={8} r={7} fill={flower.petal} />
          <circle cx={0} cy={0} r={5.5} fill={PALETTE.accents.butterYellow} />
        </g>
      ))}
    </svg>
  );
};
