import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type ToyBoxSize = "large" | "small";

export type ToyBoxProps = {
  size?: ToyBoxSize;
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * ToyBox (Episode 3 - Besar & Kecil) — Kotak mainan kayu pastel.
 * Menggunakan viewBox dan garis lantai yang sama agar perbandingan ukuran
 * 'large' vs 'small' langsung terlihat jelas secara proporsional.
 */
export const ToyBox: React.FC<ToyBoxProps> = ({
  size = "large",
  width = 280,
  height = 220,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  if (size === "small") {
    return (
      <svg
        viewBox="0 0 280 220"
        width={width}
        height={height}
        style={style}
        className={className}
        role="img"
        aria-label="Kotak mainan kecil"
      >
        {/* Bayangan lantai */}
        <ellipse
          cx={140}
          cy={202}
          rx={62}
          ry={9}
          fill={PALETTE.neutral.warmSand}
          opacity={0.6}
        />

        {/* Badan kotak mungil */}
        <rect
          x={84}
          y={114}
          width={112}
          height={84}
          rx={16}
          fill={PALETTE.environment.warmSoil}
          {...outlineStd}
        />
        {/* Panel depan krem lembut */}
        <rect
          x={96}
          y={128}
          width={88}
          height={58}
          rx={10}
          fill={PALETTE.neutral.softPaper}
          {...outlineSubtle}
        />
        {/* Pegangan celah oval */}
        <rect
          x={124}
          y={136}
          width={32}
          height={10}
          rx={5}
          fill={PALETTE.character.hairCaramel}
        />
        {/* 1 lingkaran hias pastel */}
        <circle
          cx={140}
          cy={166}
          r={10}
          fill={PALETTE.accents.butterYellow}
          {...outlineSubtle}
        />
        {/* Tutup kotak mungil */}
        <rect
          x={76}
          y={96}
          width={128}
          height={24}
          rx={11}
          fill={PALETTE.accents.powderBlue}
          {...outlineStd}
        />
      </svg>
    );
  }

  // size === "large"
  return (
    <svg
      viewBox="0 0 280 220"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Kotak mainan besar"
    >
      {/* Bayangan lantai */}
      <ellipse
        cx={140}
        cy={202}
        rx={112}
        ry={12}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Badan peti mainan lebar */}
      <rect
        x={34}
        y={64}
        width={212}
        height={134}
        rx={22}
        fill={PALETTE.environment.warmSoil}
        {...outlineStd}
      />
      {/* Panel depan krem lembut */}
      <rect
        x={52}
        y={84}
        width={176}
        height={96}
        rx={14}
        fill={PALETTE.neutral.softPaper}
        {...outlineSubtle}
      />
      {/* Pegangan celah oval besar */}
      <rect
        x={114}
        y={96}
        width={52}
        height={14}
        rx={7}
        fill={PALETTE.character.hairCaramel}
      />
      {/* Dekorasi bentuk pastel ramah balita */}
      <circle
        cx={96}
        cy={146}
        r={15}
        fill={PALETTE.accents.butterYellow}
        {...outlineSubtle}
      />
      <rect
        x={128}
        y={132}
        width={28}
        height={28}
        rx={8}
        fill={PALETTE.accents.mintGreen}
        {...outlineSubtle}
      />
      <circle
        cx={186}
        cy={146}
        r={15}
        fill={PALETTE.accents.coralRose}
        {...outlineSubtle}
      />
      {/* Tutup peti besar membulat */}
      <rect
        x={22}
        y={38}
        width={236}
        height={34}
        rx={15}
        fill={PALETTE.accents.powderBlue}
        {...outlineStd}
      />
    </svg>
  );
};
