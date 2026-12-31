import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type ColorBallColor = "red" | "yellow" | "blue" | "green";

export type ColorBallProps = {
  color?: ColorBallColor;
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

const BALL_COLORS: Record<
  ColorBallColor,
  { main: string; stripe: string; label: string }
> = {
  red: {
    main: PALETTE.accents.coralRose,
    stripe: PALETTE.accents.blushPink,
    label: "Bola merah pastel",
  },
  yellow: {
    main: PALETTE.accents.butterYellow,
    stripe: PALETTE.environment.sunlightButter,
    label: "Bola kuning pastel",
  },
  blue: {
    main: PALETTE.accents.powderBlue,
    stripe: PALETTE.environment.skyHorizon,
    label: "Bola biru pastel",
  },
  green: {
    main: PALETTE.accents.mintGreen,
    stripe: PALETTE.environment.meadowGreen,
    label: "Bola hijau pastel",
  },
};

/**
 * ColorBall (Episode 2) — Bola warna pastel lembut ramah balita.
 */
export const ColorBall: React.FC<ColorBallProps> = ({
  color = "red",
  width = 200,
  height = 200,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");
  const theme = BALL_COLORS[color];
  const clipId = `color-ball-clip-${color}`;

  return (
    <svg
      viewBox="0 0 200 200"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label={theme.label}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx={100} cy={96} r={72} />
        </clipPath>
      </defs>

      {/* Bayangan lantai lembut */}
      <ellipse
        cx={100}
        cy={180}
        rx={52}
        ry={10}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Bola utama */}
      <circle cx={100} cy={96} r={72} fill={theme.main} />

      {/* Aksen garis lengkung lembut di dalam bola */}
      <g clipPath={`url(#${clipId})`}>
        <path
          d="M 24 88 Q 100 54 176 92 L 176 118 Q 100 82 24 114 Z"
          fill={theme.stripe}
          opacity={0.9}
        />
        <path
          d="M 24 88 Q 100 54 176 92"
          fill="none"
          {...outlineSubtle}
          opacity={0.45}
        />
        <path
          d="M 24 114 Q 100 82 176 118"
          fill="none"
          {...outlineSubtle}
          opacity={0.45}
        />
      </g>

      {/* Kilau cahaya lembut */}
      <ellipse
        cx={74}
        cy={62}
        rx={18}
        ry={10}
        transform="rotate(-32 74 62)"
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.68}
      />
      <circle
        cx={58}
        cy={78}
        r={5}
        fill={PALETTE.neutral.cloudWhite}
        opacity={0.68}
      />

      {/* Garis kontur seragam */}
      <circle cx={100} cy={96} r={72} fill="none" {...outlineStd} />
    </svg>
  );
};
