import React from "react";
import { PALETTE, getOutlineProps } from "../../design/palette";

export type GiftBoxProps = {
  isOpen?: boolean;
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * GiftBox (Episode 1) — Kotak kejutan pastel ramah balita.
 * Mendukung status tertutup (isOpen=false) dan terbuka (isOpen=true).
 */
export const GiftBox: React.FC<GiftBoxProps> = ({
  isOpen = false,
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
      aria-label={isOpen ? "Kotak hadiah terbuka" : "Kotak hadiah tertutup"}
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={120}
        cy={218}
        rx={76}
        ry={12}
        fill={PALETTE.neutral.warmSand}
        opacity={0.6}
      />

      {/* Bagian dalam kotak saat terbuka */}
      {isOpen && (
        <g id="gift-inside">
          <ellipse
            cx={120}
            cy={116}
            rx={62}
            ry={16}
            fill={PALETTE.character.hairCaramel}
            opacity={0.55}
            {...outlineStd}
          />
          {/* Kilau lembut kejutan */}
          <circle
            cx={94}
            cy={76}
            r={6}
            fill={PALETTE.environment.sunlightButter}
          />
          <circle
            cx={124}
            cy={60}
            r={8}
            fill={PALETTE.accents.butterYellow}
          />
          <circle cx={150} cy={80} r={5} fill={PALETTE.accents.coralRose} />
        </g>
      )}

      {/* Badan kotak utama */}
      <g id="gift-body">
        <rect
          x={52}
          y={114}
          width={136}
          height={98}
          rx={18}
          fill={PALETTE.accents.butterYellow}
          {...outlineStd}
        />
        {/* Pita vertikal di badan kotak */}
        <rect
          x={106}
          y={114}
          width={28}
          height={98}
          fill={PALETTE.accents.coralRose}
          {...outlineSubtle}
        />
        {/* Garis luar badan kotak agar ujung pita menyatu rapi */}
        <rect
          x={52}
          y={114}
          width={136}
          height={98}
          rx={18}
          fill="none"
          {...outlineStd}
        />
      </g>

      {/* Tutup kotak + simpul pita (berubah posisi saat isOpen) */}
      <g
        id="gift-lid"
        transform={
          isOpen ? "translate(42, -32) rotate(24 120 100)" : "translate(0, 0)"
        }
      >
        {/* Simpul pita kiri & kanan */}
        <ellipse
          cx={98}
          cy={76}
          rx={22}
          ry={14}
          transform="rotate(-20 98 76)"
          fill={PALETTE.accents.coralRose}
          {...outlineStd}
        />
        <ellipse
          cx={142}
          cy={76}
          rx={22}
          ry={14}
          transform="rotate(20 142 76)"
          fill={PALETTE.accents.coralRose}
          {...outlineStd}
        />
        {/* Papan tutup kotak */}
        <rect
          x={42}
          y={86}
          width={156}
          height={34}
          rx={14}
          fill={PALETTE.environment.sunlightButter}
          {...outlineStd}
        />
        {/* Pita tengah pada tutup */}
        <rect
          x={106}
          y={86}
          width={28}
          height={34}
          fill={PALETTE.accents.coralRose}
          {...outlineSubtle}
        />
        <rect
          x={42}
          y={86}
          width={156}
          height={34}
          rx={14}
          fill="none"
          {...outlineStd}
        />
        {/* Tengah simpul pita */}
        <circle
          cx={120}
          cy={82}
          r={12}
          fill={PALETTE.accents.blushPink}
          {...outlineStd}
        />
      </g>
    </svg>
  );
};
