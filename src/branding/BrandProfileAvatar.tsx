import React from "react";
import { AbsoluteFill } from "remotion";
import { ArunaPadaIcon } from "../assets/branding/ArunaPadaIcon";
import {
  BRAND_PALETTE,
  BRAND_TYPOGRAPHY,
  YOUTUBE_BRAND_SPECS,
} from "../design/brandTheme";

export type BrandProfileAvatarProps = {
  /** Tampilkan garis bantu crop lingkaran YouTube & area aman 72% saat dicek di Studio */
  showCropGuide?: boolean;
};

/**
 * BrandProfileAvatar (800 x 800 px) — Foto Profil Channel YouTube "Aruna Pada".
 * - Hanya menampilkan `ArunaPadaIcon` tanpa teks agar tetap tajam di layar HP & TV.
 * - Ikon berada rapi di dalam area aman 72% tengah (576 px) sehingga aman dari crop lingkaran.
 */
export const BrandProfileAvatar: React.FC<BrandProfileAvatarProps> = ({
  showCropGuide = false,
}) => {
  const { width, height, safeDiameter } = YOUTUBE_BRAND_SPECS.avatar;
  const center = width / 2;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND_PALETTE.morningCream,
        backgroundImage: `radial-gradient(circle at 50% 50%, ${BRAND_PALETTE.support.dawnGlow} 0%, ${BRAND_PALETTE.morningCream} 70%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Ukuran 608 px -> lingkaran terluar ikon tepat ~565 px (di dalam batas aman 72% = 576 px) */}
      <ArunaPadaIcon showCircleBg size={608} />

      {/* Garis bantu opsional untuk validasi crop bulat di Remotion Studio */}
      {showCropGuide && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
          }}
        >
          {/* Area sudut luar yang akan terpotong mask lingkaran YouTube */}
          <defs>
            <mask id="avatar-crop-mask">
              <rect width={width} height={height} fill="white" />
              <circle cx={center} cy={center} r={center - 2} fill="black" />
            </mask>
          </defs>
          <rect
            width={width}
            height={height}
            fill={BRAND_PALETTE.cocoaInk}
            opacity={0.14}
            mask="url(#avatar-crop-mask)"
          />

          {/* Garis batas lingkaran crop YouTube 800 px */}
          <circle
            cx={center}
            cy={center}
            r={center - 3}
            fill="none"
            stroke={BRAND_PALETTE.support.guideCoral}
            strokeWidth={4}
            strokeDasharray="16 12"
          />

          {/* Garis batas area aman 72% tengah (576 px) */}
          <circle
            cx={center}
            cy={center}
            r={safeDiameter / 2}
            fill="none"
            stroke={BRAND_PALETTE.support.guideSage}
            strokeWidth={4}
            strokeDasharray="12 10"
          />

          {/* Label panduan */}
          <g transform="translate(26, 22)">
            <rect
              x={0}
              y={0}
              width={254}
              height={34}
              rx={17}
              fill={BRAND_PALETTE.morningCream}
              stroke={BRAND_PALETTE.support.guideCoral}
              strokeWidth={2.5}
            />
            <text
              x={127}
              y={23}
              textAnchor="middle"
              fontFamily={BRAND_TYPOGRAPHY.fontFamily}
              fontSize={16}
              fontWeight={600}
              fill={BRAND_PALETTE.cocoaInk}
            >
              Crop Lingkaran YouTube (800px)
            </text>
          </g>

          <g transform={`translate(${center - 102}, ${center - safeDiameter / 2 - 44})`}>
            <rect
              x={0}
              y={0}
              width={204}
              height={32}
              rx={16}
              fill={BRAND_PALETTE.morningCream}
              stroke={BRAND_PALETTE.support.guideSage}
              strokeWidth={2.5}
            />
            <text
              x={102}
              y={21}
              textAnchor="middle"
              fontFamily={BRAND_TYPOGRAPHY.fontFamily}
              fontSize={15}
              fontWeight={600}
              fill={BRAND_PALETTE.cocoaInk}
            >
              Area Aman 72% (576px)
            </text>
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};
