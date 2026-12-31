import React from "react";
import { PALETTE, STROKE, getOutlineProps } from "../../design/palette";

export type PlushElephantProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * PlushElephant (Episode 3) — Boneka gajah kain empuk warna biru pastel.
 */
export const PlushElephant: React.FC<PlushElephantProps> = ({
  width = 260,
  height = 240,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 260 240"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Boneka gajah empuk"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={130}
        cy={218}
        rx={76}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Badan boneka duduk bulat */}
      <g id="elephant-body">
        <ellipse
          cx={130}
          cy={170}
          rx={56}
          ry={46}
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        {/* Perut kain lembut */}
        <ellipse
          cx={130}
          cy={176}
          rx={32}
          ry={28}
          fill={PALETTE.environment.skyHorizon}
        />
        {/* Garis jahitan kain boneka halus */}
        <line
          x1={130}
          y1={152}
          x2={130}
          y2={198}
          stroke={STROKE.softColor}
          strokeWidth={2}
          strokeDasharray="5 5"
          strokeLinecap="round"
          opacity={0.6}
        />
        {/* Tangan mungil boneka */}
        <ellipse
          cx={78}
          cy={164}
          rx={15}
          ry={22}
          transform="rotate(24 78 164)"
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        <ellipse
          cx={182}
          cy={164}
          rx={15}
          ry={22}
          transform="rotate(-24 182 164)"
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        {/* Dua kaki duduk menghadap depan dengan telapak lembut */}
        <circle
          cx={94}
          cy={202}
          r={22}
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        <circle cx={94} cy={203} r={12} fill={PALETTE.neutral.cloudWhite} />
        <circle
          cx={166}
          cy={202}
          r={22}
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        <circle cx={166} cy={203} r={12} fill={PALETTE.neutral.cloudWhite} />
      </g>

      {/* Kepala & telinga lebar empuk */}
      <g id="elephant-head">
        {/* Telinga kiri lebar */}
        <ellipse
          cx={62}
          cy={98}
          rx={36}
          ry={42}
          transform="rotate(-14 62 98)"
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        <ellipse
          cx={64}
          cy={100}
          rx={22}
          ry={27}
          transform="rotate(-14 64 100)"
          fill={PALETTE.accents.blushPink}
        />
        {/* Telinga kanan lebar */}
        <ellipse
          cx={198}
          cy={98}
          rx={36}
          ry={42}
          transform="rotate(14 198 98)"
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        <ellipse
          cx={196}
          cy={100}
          rx={22}
          ry={27}
          transform="rotate(14 196 100)"
          fill={PALETTE.accents.blushPink}
        />

        {/* Kepala bulat besar */}
        <circle
          cx={130}
          cy={96}
          r={52}
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        {/* Jahitan boneka tipis di dahi */}
        <line
          x1={130}
          y1={48}
          x2={130}
          y2={74}
          stroke={STROKE.softColor}
          strokeWidth={2}
          strokeDasharray="5 5"
          strokeLinecap="round"
          opacity={0.55}
        />

        {/* Pipi merona */}
        <ellipse
          cx={94}
          cy={110}
          rx={10}
          ry={6.5}
          fill={PALETTE.character.cheekBlush}
          opacity={0.75}
        />
        <ellipse
          cx={166}
          cy={110}
          rx={10}
          ry={6.5}
          fill={PALETTE.character.cheekBlush}
          opacity={0.75}
        />

        {/* Mata kancing ramah */}
        <circle cx={106} cy={94} r={7.5} fill={PALETTE.neutral.outlineInk} />
        <circle
          cx={103.5}
          cy={91.5}
          r={2.8}
          fill={PALETTE.neutral.cloudWhite}
        />
        <circle cx={154} cy={94} r={7.5} fill={PALETTE.neutral.outlineInk} />
        <circle
          cx={151.5}
          cy={91.5}
          r={2.8}
          fill={PALETTE.neutral.cloudWhite}
        />

        {/* Belalai melengkung ceria ke samping-atas */}
        <path
          d="M 118 108 C 118 134, 134 150, 152 142 C 162 138, 166 126, 158 122 C 152 119, 148 126, 144 128 C 138 130, 136 120, 140 108"
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
        {/* Lipatan lembut di belalai */}
        <path
          d="M 124 122 Q 130 124 136 121"
          fill="none"
          {...outlineSubtle}
          opacity={0.55}
        />
      </g>
    </svg>
  );
};
