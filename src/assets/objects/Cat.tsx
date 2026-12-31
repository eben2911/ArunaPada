import React from "react";
import { PALETTE, STROKE, getOutlineProps } from "../../design/palette";

export type CatProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Cat (Episode 1) — Kucing kecil pastel duduk ramah dan menggemaskan.
 */
export const Cat: React.FC<CatProps> = ({
  width = 240,
  height = 240,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 240 240"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Kucing kecil"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={120}
        cy={218}
        rx={68}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Ekor melengkung lembut di belakang */}
      <g id="cat-tail">
        <path
          d="M 164 196 Q 214 196 208 148 Q 204 128 190 132"
          fill="none"
          stroke={STROKE.color}
          strokeWidth={22}
          strokeLinecap="round"
        />
        <path
          d="M 164 196 Q 214 196 208 148 Q 204 128 190 132"
          fill="none"
          stroke={PALETTE.accents.peachApricot}
          strokeWidth={12}
          strokeLinecap="round"
        />
      </g>

      {/* Badan bulat duduk */}
      <g id="cat-body">
        <path
          d="M 74 176 C 74 138, 94 126, 120 126 C 146 126, 166 138, 166 176 C 166 204, 150 214, 120 214 C 90 214, 74 204, 74 176 Z"
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />
        {/* Perut krem lembut */}
        <ellipse
          cx={120}
          cy={182}
          rx={28}
          ry={26}
          fill={PALETTE.neutral.cloudWhite}
        />
        {/* Dua cakar depan mungil */}
        <ellipse
          cx={98}
          cy={208}
          rx={15}
          ry={11}
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />
        <ellipse
          cx={142}
          cy={208}
          rx={15}
          ry={11}
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />
      </g>

      {/* Kepala & telinga membulat */}
      <g id="cat-head">
        {/* Telinga kiri membulat */}
        <path
          d="M 68 86 Q 60 44 88 54 Q 100 58 106 72 Z"
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />
        <path
          d="M 74 79 Q 70 57 86 62 Q 94 65 97 74 Z"
          fill={PALETTE.accents.blushPink}
        />
        {/* Telinga kanan membulat */}
        <path
          d="M 172 86 Q 180 44 152 54 Q 140 58 134 72 Z"
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />
        <path
          d="M 166 79 Q 170 57 154 62 Q 146 65 143 74 Z"
          fill={PALETTE.accents.blushPink}
        />

        {/* Bentuk kepala oval lebar */}
        <ellipse
          cx={120}
          cy={106}
          rx={60}
          ry={48}
          fill={PALETTE.accents.peachApricot}
          {...outlineStd}
        />

        {/* 3 garis belang lembut di dahi */}
        <line
          x1={120}
          y1={64}
          x2={120}
          y2={78}
          stroke={PALETTE.character.hairCaramel}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <line
          x1={106}
          y1={68}
          x2={108}
          y2={79}
          stroke={PALETTE.character.hairCaramel}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={134}
          y1={68}
          x2={132}
          y2={79}
          stroke={PALETTE.character.hairCaramel}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Pipi merona */}
        <ellipse
          cx={82}
          cy={118}
          rx={10}
          ry={6.5}
          fill={PALETTE.character.cheekBlush}
          opacity={0.75}
        />
        <ellipse
          cx={158}
          cy={118}
          rx={10}
          ry={6.5}
          fill={PALETTE.character.cheekBlush}
          opacity={0.75}
        />

        {/* Mata ramah berkilau */}
        <circle cx={96} cy={104} r={7.5} fill={PALETTE.neutral.outlineInk} />
        <circle cx={93.5} cy={101.5} r={2.8} fill={PALETTE.neutral.cloudWhite} />
        <circle cx={144} cy={104} r={7.5} fill={PALETTE.neutral.outlineInk} />
        <circle
          cx={141.5}
          cy={101.5}
          r={2.8}
          fill={PALETTE.neutral.cloudWhite}
        />

        {/* Hidung mungil & senyum kucing */}
        <ellipse
          cx={120}
          cy={114}
          rx={6.5}
          ry={4.5}
          fill={PALETTE.accents.coralRose}
        />
        <path
          d="M 108 122 Q 114 129 120 122 Q 126 129 132 122"
          fill="none"
          {...outlineSubtle}
        />

        {/* Kumis pendek membulat lembut */}
        <line x1={62} y1={110} x2={76} y2={112} {...outlineSubtle} />
        <line x1={60} y1={122} x2={75} y2={120} {...outlineSubtle} />
        <line x1={178} y1={110} x2={164} y2={112} {...outlineSubtle} />
        <line x1={180} y1={122} x2={165} y2={120} {...outlineSubtle} />
      </g>
    </svg>
  );
};
