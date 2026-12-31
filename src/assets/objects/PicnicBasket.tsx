import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type PicnicBasketProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * PicnicBasket (Episode 4) — Keranjang piknik anyaman pastel dengan serbet kain lembut.
 */
export const PicnicBasket: React.FC<PicnicBasketProps> = ({
  width = 260,
  height = 230,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 260 230"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Keranjang piknik"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={130}
        cy={210}
        rx={86}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Gagang keranjang melengkung kokoh */}
      <path
        d="M 68 104 C 68 24, 192 24, 192 104"
        fill="none"
        stroke={PALETTE.neutral.outlineInk}
        strokeWidth={22}
        strokeLinecap="round"
      />
      <path
        d="M 68 104 C 68 24, 192 24, 192 104"
        fill="none"
        stroke={PALETTE.character.hairCaramel}
        strokeWidth={12}
        strokeLinecap="round"
      />

      {/* Badan keranjang anyaman */}
      <path
        d="M 40 104 L 220 104 L 202 192 Q 198 206 180 206 L 80 206 Q 62 206 58 192 Z"
        fill={PALETTE.character.skinWarmMedium}
        {...outlineStd}
      />

      {/* Garis anyaman horizontal & vertikal halus */}
      <line
        x1={48}
        y1={142}
        x2={212}
        y2={142}
        {...outlineSubtle}
        stroke={PALETTE.character.hairCaramel}
      />
      <line
        x1={54}
        y1={174}
        x2={206}
        y2={174}
        {...outlineSubtle}
        stroke={PALETTE.character.hairCaramel}
      />
      <line
        x1={94}
        y1={116}
        x2={98}
        y2={204}
        {...outlineSubtle}
        stroke={PALETTE.character.hairCaramel}
      />
      <line
        x1={130}
        y1={116}
        x2={130}
        y2={204}
        {...outlineSubtle}
        stroke={PALETTE.character.hairCaramel}
      />
      <line
        x1={166}
        y1={116}
        x2={162}
        y2={204}
        {...outlineSubtle}
        stroke={PALETTE.character.hairCaramel}
      />

      {/* Kain serbet piknik lembut menyembul di bibir keranjang */}
      <path
        d="M 38 100 Q 60 128 84 114 Q 108 134 130 116 Q 152 134 176 114 Q 200 128 222 100 Z"
        fill={PALETTE.neutral.cloudWhite}
        {...outlineSubtle}
      />
      {/* Strip kecil pastel koral di serbet */}
      <path
        d="M 52 106 Q 74 116 96 108 Q 130 120 164 108 Q 186 116 208 106"
        fill="none"
        stroke={PALETTE.accents.coralRose}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.75}
      />

      {/* Bibir keranjang membulat */}
      <rect
        x={30}
        y={88}
        width={200}
        height={24}
        rx={12}
        fill={PALETTE.environment.warmSoil}
        {...outlineStd}
      />
    </svg>
  );
};
