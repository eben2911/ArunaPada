import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type RubberDuckProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * RubberDuck (Episode 2 & 3) — Mainan bebek karet kuning pastel klasik.
 */
export const RubberDuck: React.FC<RubberDuckProps> = ({
  width = 220,
  height = 210,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 220 210"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Bebek karet kuning"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={112}
        cy={188}
        rx={68}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Badan bebek karet duduk rata + ekor kecil naik */}
      <path
        d="M 48 134 C 48 106, 78 102, 114 106 C 146 110, 170 100, 186 88 C 194 114, 188 144, 170 166 C 154 182, 128 184, 102 184 C 70 184, 48 166, 48 134 Z"
        fill={PALETTE.accents.butterYellow}
        {...outlineStd}
      />

      {/* Sayap emboss lembut */}
      <path
        d="M 94 134 C 114 126, 146 130, 154 146 C 144 162, 112 164, 94 154 C 86 150, 86 138, 94 134 Z"
        fill={PALETTE.environment.sunlightButter}
        {...outlineSubtle}
      />

      {/* Kepala bulat bebek karet */}
      <circle
        cx={84}
        cy={76}
        r={40}
        fill={PALETTE.accents.butterYellow}
        {...outlineStd}
      />

      {/* Jambul karet mungil di puncak */}
      <path
        d="M 76 38 Q 84 24 94 36"
        fill={PALETTE.accents.butterYellow}
        {...outlineStd}
      />

      {/* Kilau karet lembut di kepala */}
      <ellipse
        cx={96}
        cy={56}
        rx={12}
        ry={6}
        transform="rotate(22 96 56)"
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.65}
      />

      {/* Paruh oranye persik bulat */}
      <ellipse
        cx={42}
        cy={84}
        rx={20}
        ry={11}
        fill={PALETTE.accents.peachApricot}
        {...outlineStd}
      />
      <path d="M 30 86 Q 42 91 54 86" fill="none" {...outlineSubtle} />

      {/* Pipi merona */}
      <ellipse
        cx={84}
        cy={90}
        rx={9}
        ry={6}
        fill={PALETTE.character.cheekBlush}
        opacity={0.75}
      />

      {/* Mata ramah berkilau */}
      <circle cx={72} cy={72} r={7} fill={PALETTE.neutral.outlineInk} />
      <circle cx={70} cy={69.5} r={2.6} fill={PALETTE.neutral.cloudWhite} />
    </svg>
  );
};
