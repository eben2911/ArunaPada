import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { ArunaPadaIcon } from "../../assets/branding/ArunaPadaIcon";
import { ParkBg } from "../../assets/backgrounds/ParkBg";
import { PlayroomBg } from "../../assets/backgrounds/PlayroomBg";
import { BRAND_PALETTE, BRAND_TYPOGRAPHY } from "../../design/brandTheme";

export const THUMBNAIL_WIDTH = 1280;
export const THUMBNAIL_HEIGHT = 720;

export type EpisodeThumbnailFrameProps = {
  /** Nomor episode (1..5) */
  episodeNumber: number;
  /** Label lencana kanan atas opsional (default: "EPISODE X") */
  badgeLabel?: string;
  /** Latar ruang bermain atau taman sesuai episode */
  background: "playroom" | "park";
  /** Judul utama besar (singkat & mudah dibaca di layar HP) */
  headline: string;
  /** Ukuran font judul utama (default 72 px) */
  headlineSize?: number;
  /** Sub-label singkat tema edukasi dalam kapsul pastel */
  topicPill: string;
  /** Warna aksen pastel kapsul episode & tema */
  accentColor: string;
  /** Warna aksen opsional untuk kapsul tema di bawah judul */
  topicPillColor?: string;
  /** Elemen karakter & objek hero di panggung tengah */
  children: React.ReactNode;
};

/**
 * EpisodeThumbnailFrame — Template standar thumbnail YouTube (1280x720 px)
 * untuk seluruh episode Aruna Pada:
 * - Logo Aruna Pada konsisten di pojok kiri atas
 * - Lencana "EPISODE X" pastel di pojok kanan atas
 * - Judul Fredoka Bold ber-outline krem tebal agar super terbaca di layar HP kecil
 * - Pojok kanan bawah dijaga lega dari objek penting (aman dari badge durasi YouTube)
 */
export const EpisodeThumbnailFrame: React.FC<EpisodeThumbnailFrameProps> = ({
  episodeNumber,
  badgeLabel,
  background,
  headline,
  headlineSize = 72,
  topicPill,
  accentColor,
  topicPillColor,
  children,
}) => {
  const rawId = useId();
  const glowId = `thumb-glow-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const pillFill = topicPillColor ?? accentColor;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND_PALETTE.morningCream,
        overflow: "hidden",
      }}
    >
      {/* Latar episode asli skala 1280x720 */}
      <div style={{ position: "absolute", inset: 0 }}>
        {background === "playroom" ? (
          <PlayroomBg width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT} />
        ) : (
          <ParkBg width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT} />
        )}
      </div>

      {/* Pendaran krem fajar sangat halus di tengah agar judul & karakter makin menonjol */}
      <svg
        width={THUMBNAIL_WIDTH}
        height={THUMBNAIL_HEIGHT}
        viewBox={`0 0 ${THUMBNAIL_WIDTH} ${THUMBNAIL_HEIGHT}`}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="48%" r="54%">
            <stop
              offset="0%"
              stopColor={BRAND_PALETTE.morningCream}
              stopOpacity={0.56}
            />
            <stop
              offset="68%"
              stopColor={BRAND_PALETTE.morningCream}
              stopOpacity={0.14}
            />
            <stop
              offset="100%"
              stopColor={BRAND_PALETTE.morningCream}
              stopOpacity={0}
            />
          </radialGradient>
        </defs>
        <rect
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
          fill={`url(#${glowId})`}
        />
      </svg>

      {/* Panggung karakter & objek hero episode */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        {children}
      </div>

      {/* Baris atas: Logo Aruna Pada (kiri atas) + Lencana Episode (kanan atas) */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 24,
          right: 24,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 10,
        }}
      >
        {/* Logo channel Aruna Pada kiri atas (bersih di atas rel jendela 73px) */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            backgroundColor: "rgba(255, 248, 238, 0.94)",
            border: `3px solid ${BRAND_PALETTE.cocoaInk}`,
            boxShadow: `0 3px 0 ${BRAND_PALETTE.peachDawn}`,
            borderRadius: 999,
            padding: "4px 14px 4px 6px",
          }}
        >
          <ArunaPadaIcon showCircleBg size={34} style={{ flexShrink: 0 }} />
          <span
            style={{
              fontFamily: BRAND_TYPOGRAPHY.fontFamily,
              fontSize: 20,
              fontWeight: BRAND_TYPOGRAPHY.weights.bold,
              color: BRAND_PALETTE.cocoaInk,
              letterSpacing: "0.01em",
              lineHeight: 1,
            }}
          >
            {BRAND_TYPOGRAPHY.channelName}
          </span>
        </div>

        {/* Lencana Nomor Episode di kanan atas */}
        <div
          style={{
            backgroundColor: accentColor,
            border: `3.5px solid ${BRAND_PALETTE.cocoaInk}`,
            boxShadow: `0 4px 0 ${BRAND_PALETTE.cocoaInk}`,
            borderRadius: 999,
            padding: "7px 20px",
            fontFamily: BRAND_TYPOGRAPHY.fontFamily,
            fontSize: 23,
            fontWeight: BRAND_TYPOGRAPHY.weights.bold,
            color: BRAND_PALETTE.cocoaInk,
            letterSpacing: "0.04em",
            lineHeight: 1,
          }}
        >
          {badgeLabel ?? `EPISODE ${episodeNumber}`}
        </div>
      </div>

      {/* Judul utama besar ber-outline krem tebal (SVG paintOrder="stroke" agar mulus) */}
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 10,
        }}
      >
        <svg
          width={THUMBNAIL_WIDTH}
          height={102}
          viewBox={`0 0 ${THUMBNAIL_WIDTH} 102`}
          style={{ overflow: "visible" }}
        >
          {/* Bayangan hangat lembut di bawah teks */}
          <text
            x={THUMBNAIL_WIDTH / 2}
            y={76}
            textAnchor="middle"
            fontFamily={BRAND_TYPOGRAPHY.fontFamily}
            fontSize={headlineSize}
            fontWeight={BRAND_TYPOGRAPHY.weights.bold}
            fill={BRAND_PALETTE.cocoaInk}
            opacity={0.22}
            transform="translate(0, 6)"
            stroke={BRAND_PALETTE.cocoaInk}
            strokeWidth={18}
            strokeLinejoin="round"
            strokeLinecap="round"
            paintOrder="stroke fill"
          >
            {headline}
          </text>

          {/* Judul utama cokelat kakao dengan outline krem pagi tebal */}
          <text
            x={THUMBNAIL_WIDTH / 2}
            y={76}
            textAnchor="middle"
            fontFamily={BRAND_TYPOGRAPHY.fontFamily}
            fontSize={headlineSize}
            fontWeight={BRAND_TYPOGRAPHY.weights.bold}
            fill={BRAND_PALETTE.cocoaInk}
            stroke={BRAND_PALETTE.morningCream}
            strokeWidth={18}
            strokeLinejoin="round"
            strokeLinecap="round"
            paintOrder="stroke fill"
          >
            {headline}
          </text>
        </svg>

        {/* Kapsul tema edukasi singkat */}
        <div
          style={{
            marginTop: 2,
            backgroundColor: pillFill,
            border: `3.5px solid ${BRAND_PALETTE.cocoaInk}`,
            boxShadow: "0 5px 0 rgba(92, 71, 66, 0.24)",
            borderRadius: 999,
            padding: "7px 26px",
            fontFamily: BRAND_TYPOGRAPHY.fontFamily,
            fontSize: 27,
            fontWeight: BRAND_TYPOGRAPHY.weights.bold,
            color: BRAND_PALETTE.cocoaInk,
            letterSpacing: "0.03em",
            lineHeight: 1.05,
          }}
        >
          {topicPill}
        </div>
      </div>

      {/* Bingkai tepi lembut 10px agar tampak rapi seperti sampul buku cerita anak */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          border: `10px solid rgba(255, 248, 238, 0.72)`,
          boxSizing: "border-box",
          pointerEvents: "none",
          zIndex: 20,
        }}
      />
    </AbsoluteFill>
  );
};
