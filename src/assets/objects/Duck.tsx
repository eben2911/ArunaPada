import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type DuckProps = {
  variant?: "cream" | "yellow";
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Duck (Episode 1) — Bebek taman ramah (mendukung varian krem putih atau kuning lembut).
 */
export const Duck: React.FC<DuckProps> = ({
  variant = "cream",
  width = 240,
  height = 240,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");
  const bodyColor =
    variant === "yellow"
      ? PALETTE.accents.butterYellow
      : PALETTE.neutral.cloudWhite;
  const wingColor =
    variant === "yellow"
      ? PALETTE.environment.sunlightButter
      : PALETTE.neutral.softPaper;

  return (
    <svg
      viewBox="0 0 240 240"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Bebek ramah"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={124}
        cy={218}
        rx={68}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Kaki bebek bulat lembut simetris */}
      <g id="duck-feet">
        {/* Batang kaki kiri & kanan */}
        <rect
          x={96}
          y={184}
          width={12}
          height={24}
          rx={6}
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />
        <rect
          x={140}
          y={184}
          width={12}
          height={24}
          rx={6}
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />
        {/* Telapak kaki bulat */}
        <ellipse
          cx={98}
          cy={210}
          rx={18}
          ry={8}
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />
        <ellipse
          cx={142}
          cy={210}
          rx={18}
          ry={8}
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />
      </g>

      {/* Badan bebek membulat */}
      <g id="duck-body">
        <path
          d="M 64 148 C 64 116, 94 112, 128 118 C 162 124, 184 116, 198 106 C 204 128, 196 154, 178 172 C 160 192, 134 196, 108 194 C 80 192, 64 174, 64 148 Z"
          fill={bodyColor}
          {...outlineStd}
        />
        {/* Sayap lembut di sisi badan */}
        <path
          d="M 104 146 C 122 136, 154 140, 164 156 C 154 174, 122 178, 104 166 C 98 162, 98 150, 104 146 Z"
          fill={wingColor}
          {...outlineSubtle}
        />
      </g>

      {/* Kepala, jambul, paruh, dan mata ramah */}
      <g id="duck-head">
        {/* Jambul lembut di atas kepala */}
        <path
          d="M 88 52 Q 84 36 98 44 Q 108 34 110 50"
          fill={bodyColor}
          {...outlineStd}
        />
        {/* Kepala bulat */}
        <circle
          cx={94}
          cy={94}
          r={42}
          fill={bodyColor}
          {...outlineStd}
        />
        {/* Paruh bulat lembut */}
        <ellipse
          cx={50}
          cy={102}
          rx={22}
          ry={12}
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />
        {/* Garis senyum paruh */}
        <path
          d="M 36 104 Q 50 110 64 104"
          fill="none"
          {...outlineSubtle}
        />
        {/* Pipi merona */}
        <ellipse
          cx={92}
          cy={108}
          rx={10}
          ry={6.5}
          fill={PALETTE.character.cheekBlush}
          opacity={0.75}
        />
        {/* Mata ramah berkilau */}
        <circle cx={82} cy={88} r={7.5} fill={PALETTE.neutral.outlineInk} />
        <circle cx={79.5} cy={85.5} r={2.8} fill={PALETTE.neutral.cloudWhite} />
      </g>
    </svg>
  );
};
