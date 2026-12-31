import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type BlueBucketProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * BlueBucket (Episode 2) — Ember mainan biru pastel dengan gagang membulat.
 */
export const BlueBucket: React.FC<BlueBucketProps> = ({
  width = 220,
  height = 220,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 220 220"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Ember biru pastel"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={110}
        cy={200}
        rx={62}
        ry={10}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Gagang melengkung di belakang bibir ember */}
      <path
        d="M 52 88 C 52 24, 168 24, 168 88"
        fill="none"
        stroke={PALETTE.neutral.outlineInk}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d="M 52 88 C 52 24, 168 24, 168 88"
        fill="none"
        stroke={PALETTE.environment.warmSoil}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* Pegangan empuk kuning pastel di puncak gagang */}
      <rect
        x={84}
        y={26}
        width={52}
        height={18}
        rx={9}
        fill={PALETTE.accents.butterYellow}
        {...outlineStd}
      />

      {/* Badan ember meruncing lembut */}
      <path
        d="M 48 86 L 172 86 L 156 186 Q 154 198 138 198 L 82 198 Q 66 198 64 186 Z"
        fill={PALETTE.accents.powderBlue}
        {...outlineStd}
      />

      {/* Garis dekoratif lembut di tengah ember */}
      <path
        d="M 56 132 Q 110 144 164 132"
        fill="none"
        stroke={PALETTE.environment.skyHorizon}
        strokeWidth={10}
        strokeLinecap="round"
      />

      {/* Kilau sisi ember */}
      <path
        d="M 74 114 L 80 176"
        fill="none"
        stroke={PALETTE.neutral.cloudWhite}
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.5}
      />

      {/* Bibir atas ember bulat lebar */}
      <rect
        x={38}
        y={74}
        width={144}
        height={24}
        rx={12}
        fill={PALETTE.environment.skyBlue}
        {...outlineStd}
      />

      {/* Kancing sambungan gagang kiri & kanan */}
      <circle
        cx={52}
        cy={86}
        r={7}
        fill={PALETTE.accents.butterYellow}
        {...outlineSubtle}
      />
      <circle
        cx={168}
        cy={86}
        r={7}
        fill={PALETTE.accents.butterYellow}
        {...outlineSubtle}
      />
    </svg>
  );
};
