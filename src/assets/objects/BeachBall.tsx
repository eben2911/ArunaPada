import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type BeachBallProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * BeachBall (Episode 3) — Bola pantai berpanel warna-warni pastel lembut.
 */
export const BeachBall: React.FC<BeachBallProps> = ({
  width = 200,
  height = 200,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  return (
    <svg
      viewBox="0 0 200 200"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Bola pantai pastel"
    >
      <defs>
        <clipPath id="beach-ball-clip">
          <circle cx={100} cy={96} r={72} />
        </clipPath>
      </defs>

      {/* Bayangan lantai lembut */}
      <ellipse
        cx={100}
        cy={180}
        rx={54}
        ry={10}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Panel warna pastel di dalam lingkaran */}
      <g clipPath="url(#beach-ball-clip)">
        <circle cx={100} cy={96} r={72} fill={PALETTE.neutral.cloudWhite} />
        {/* Panel atas-kiri: merah koral */}
        <path
          d="M 100 96 L 20 82 L 38 18 L 108 18 Z"
          fill={PALETTE.accents.coralRose}
          {...outlineSubtle}
        />
        {/* Panel atas-kanan: biru langit */}
        <path
          d="M 100 96 L 108 18 L 182 44 L 178 106 Z"
          fill={PALETTE.accents.powderBlue}
          {...outlineSubtle}
        />
        {/* Panel bawah-kanan: hijau mint */}
        <path
          d="M 100 96 L 178 106 L 154 176 L 96 176 Z"
          fill={PALETTE.accents.mintGreen}
          {...outlineSubtle}
        />
        {/* Panel bawah-kiri: krem awan + kuning mentega */}
        <path
          d="M 100 96 L 96 176 L 24 152 L 20 82 Z"
          fill={PALETTE.accents.butterYellow}
          {...outlineSubtle}
        />
        {/* Lengkungan lembut pemisah panel */}
        <path
          d="M 100 96 Q 58 64 42 22"
          fill="none"
          {...outlineSubtle}
          opacity={0.35}
        />
      </g>

      {/* Kancing pusat bola pantai */}
      <circle
        cx={100}
        cy={96}
        r={15}
        fill={PALETTE.neutral.cloudWhite}
        {...outlineSubtle}
      />

      {/* Kilau cahaya lembut */}
      <ellipse
        cx={72}
        cy={58}
        rx={16}
        ry={9}
        transform="rotate(-32 72 58)"
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.65}
      />

      {/* Garis kontur seragam */}
      <circle cx={100} cy={96} r={72} fill="none" {...outlineStd} />
    </svg>
  );
};
