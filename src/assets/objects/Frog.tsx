import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type FrogProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Frog (Episode 1) — Katak kecil ceria membulat warna hijau mint pastel.
 */
export const Frog: React.FC<FrogProps> = ({
  width = 240,
  height = 220,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 240 220"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Katak kecil"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={120}
        cy={198}
        rx={74}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Kaki belakang terlipat lembut */}
      <g id="frog-legs">
        <ellipse
          cx={62}
          cy={168}
          rx={26}
          ry={20}
          transform="rotate(-16 62 168)"
          fill={PALETTE.environment.leafSage}
          {...outlineStd}
        />
        <ellipse
          cx={178}
          cy={168}
          rx={26}
          ry={20}
          transform="rotate(16 178 168)"
          fill={PALETTE.environment.leafSage}
          {...outlineStd}
        />
        <ellipse
          cx={56}
          cy={190}
          rx={20}
          ry={9}
          fill={PALETTE.accents.mintGreen}
          {...outlineStd}
        />
        <ellipse
          cx={184}
          cy={190}
          rx={20}
          ry={9}
          fill={PALETTE.accents.mintGreen}
          {...outlineStd}
        />
      </g>

      {/* Badan bulat + kepala menyatu khas katak ramah */}
      <g id="frog-body">
        {/* Mata menonjol besar lembut di atas kepala */}
        <circle
          cx={84}
          cy={72}
          r={26}
          fill={PALETTE.accents.mintGreen}
          {...outlineStd}
        />
        <circle
          cx={156}
          cy={72}
          r={26}
          fill={PALETTE.accents.mintGreen}
          {...outlineStd}
        />

        {/* Siluet badan & kepala oval besar */}
        <ellipse
          cx={120}
          cy={136}
          rx={68}
          ry={56}
          fill={PALETTE.accents.mintGreen}
          {...outlineStd}
        />
        {/* Menyatukan warna pangkal mata dengan kepala */}
        <circle cx={84} cy={76} r={21} fill={PALETTE.accents.mintGreen} />
        <circle cx={156} cy={76} r={21} fill={PALETTE.accents.mintGreen} />

        {/* Perut bulat krem hangat */}
        <ellipse
          cx={120}
          cy={158}
          rx={44}
          ry={30}
          fill={PALETTE.environment.sunlightButter}
          opacity={0.72}
        />

        {/* Bagian putih mata & pupil berkilau */}
        <circle
          cx={84}
          cy={72}
          r={16}
          fill={PALETTE.neutral.cloudWhite}
          {...outlineSubtle}
        />
        <circle cx={86} cy={72} r={8} fill={PALETTE.neutral.outlineInk} />
        <circle cx={83} cy={69} r={3} fill={PALETTE.neutral.cloudWhite} />

        <circle
          cx={156}
          cy={72}
          r={16}
          fill={PALETTE.neutral.cloudWhite}
          {...outlineSubtle}
        />
        <circle cx={154} cy={72} r={8} fill={PALETTE.neutral.outlineInk} />
        <circle cx={151} cy={69} r={3} fill={PALETTE.neutral.cloudWhite} />

        {/* Pipi merona */}
        <ellipse
          cx={76}
          cy={116}
          rx={11}
          ry={7}
          fill={PALETTE.character.cheekBlush}
          opacity={0.75}
        />
        <ellipse
          cx={164}
          cy={116}
          rx={11}
          ry={7}
          fill={PALETTE.character.cheekBlush}
          opacity={0.75}
        />

        {/* Senyum lebar ramah */}
        <path
          d="M 94 114 Q 120 132 146 114"
          fill="none"
          {...outlineStd}
        />

        {/* Kaki depan mungil */}
        <ellipse
          cx={94}
          cy={190}
          rx={14}
          ry={10}
          fill={PALETTE.accents.mintGreen}
          {...outlineStd}
        />
        <ellipse
          cx={146}
          cy={190}
          rx={14}
          ry={10}
          fill={PALETTE.accents.mintGreen}
          {...outlineStd}
        />
      </g>
    </svg>
  );
};
