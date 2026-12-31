import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type CowProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Cow (Episode 1) — Sapi kecil ramah dengan bercak lembut dan lonceng pastel.
 */
export const Cow: React.FC<CowProps> = ({
  width = 250,
  height = 240,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 250 240"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Sapi kecil"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={125}
        cy={218}
        rx={72}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Badan bulat duduk */}
      <g id="cow-body">
        <path
          d="M 68 170 C 68 134, 92 124, 125 124 C 158 124, 182 134, 182 170 C 182 202, 162 214, 125 214 C 88 214, 68 202, 68 170 Z"
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />
        {/* Bercak sapi lembut */}
        <ellipse
          cx={92}
          cy={170}
          rx={18}
          ry={15}
          transform="rotate(-18 92 170)"
          fill={PALETTE.character.hairCocoa}
        />
        <ellipse
          cx={160}
          cy={186}
          rx={15}
          ry={12}
          transform="rotate(20 160 186)"
          fill={PALETTE.character.hairCocoa}
        />
        {/* Kaki kuku bulat */}
        <ellipse
          cx={98}
          cy={208}
          rx={16}
          ry={11}
          fill={PALETTE.character.hairCocoa}
          {...outlineStd}
        />
        <ellipse
          cx={152}
          cy={208}
          rx={16}
          ry={11}
          fill={PALETTE.character.hairCocoa}
          {...outlineStd}
        />
        {/* Pita leher & lonceng bulat */}
        <rect
          x={96}
          y={132}
          width={58}
          height={14}
          rx={7}
          fill={PALETTE.accents.powderBlue}
          {...outlineSubtle}
        />
        <circle
          cx={125}
          cy={152}
          r={11}
          fill={PALETTE.accents.butterYellow}
          {...outlineSubtle}
        />
      </g>

      {/* Kepala sapi ramah */}
      <g id="cow-head">
        {/* Tanduk kecil tumpul */}
        <ellipse
          cx={90}
          cy={54}
          rx={9}
          ry={14}
          transform="rotate(-22 90 54)"
          fill={PALETTE.accents.butterYellow}
          {...outlineStd}
        />
        <ellipse
          cx={160}
          cy={54}
          rx={9}
          ry={14}
          transform="rotate(22 160 54)"
          fill={PALETTE.accents.butterYellow}
          {...outlineStd}
        />
        {/* Telinga menyamping lembut */}
        <ellipse
          cx={62}
          cy={82}
          rx={22}
          ry={12}
          transform="rotate(-18 62 82)"
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />
        <ellipse
          cx={63}
          cy={83}
          rx={12}
          ry={6}
          transform="rotate(-18 63 83)"
          fill={PALETTE.accents.blushPink}
        />
        <ellipse
          cx={188}
          cy={82}
          rx={22}
          ry={12}
          transform="rotate(18 188 82)"
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />
        <ellipse
          cx={187}
          cy={83}
          rx={12}
          ry={6}
          transform="rotate(18 187 83)"
          fill={PALETTE.accents.blushPink}
        />

        {/* Bentuk kepala */}
        <rect
          x={72}
          y={56}
          width={106}
          height={86}
          rx={42}
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />
        {/* Bercak di sisi mata kanan */}
        <ellipse
          cx={152}
          cy={84}
          rx={18}
          ry={16}
          fill={PALETTE.character.hairCocoa}
          opacity={0.85}
        />
        {/* Mata ramah berkilau */}
        <circle cx={100} cy={88} r={7} fill={PALETTE.neutral.outlineInk} />
        <circle cx={98} cy={85.5} r={2.5} fill={PALETTE.neutral.cloudWhite} />
        <circle cx={150} cy={88} r={7} fill={PALETTE.neutral.outlineInk} />
        <circle cx={148} cy={85.5} r={2.5} fill={PALETTE.neutral.cloudWhite} />

        {/* Moncong oval lebar merah muda lembut */}
        <ellipse
          cx={125}
          cy={120}
          rx={44}
          ry={25}
          fill={PALETTE.accents.blushPink}
          {...outlineStd}
        />
        {/* Lubang hidung lembut */}
        <ellipse
          cx={109}
          cy={115}
          rx={4.5}
          ry={3}
          fill={PALETTE.neutral.outlineInk}
        />
        <ellipse
          cx={141}
          cy={115}
          rx={4.5}
          ry={3}
          fill={PALETTE.neutral.outlineInk}
        />
        {/* Senyum hangat */}
        <path
          d="M 112 128 Q 125 137 138 128"
          fill="none"
          {...outlineSubtle}
        />
      </g>
    </svg>
  );
};
