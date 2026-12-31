import React from "react";
import { BRAND_PALETTE, BRAND_TYPOGRAPHY } from "../../design/brandTheme";
import { ArunaPadaIcon, type ArunaPadaIconAnimation } from "./ArunaPadaIcon";

export type ArunaPadaLockupProps = {
  /** Susunan ikon + wordmark menyamping atau bertumpuk */
  layout?: "horizontal" | "stacked";
  /** Tampilkan subjudul/tagline di bawah wordmark */
  showTagline?: boolean;
  /** Teks subjudul kustom (default: "Langkah Kecil, Belajar Pelan") */
  tagline?: string;
  /** Tampilkan lingkaran krem pagi pada ikon */
  showCircleBg?: boolean;
  /** Ukuran ikon (piksel) */
  iconSize?: number;
  /** Ukuran font wordmark "Aruna Pada" (piksel) */
  titleSize?: number;
  /** Ukuran font subjudul (piksel) */
  taglineSize?: number;
  /** Kontrol animasi per lapisan untuk ikon (opsional, dipakai pada bumper) */
  iconAnimation?: ArunaPadaIconAnimation;
  /** Gaya tambahan khusus blok wordmark + subjudul (opsional, mis. fade & translateY) */
  textStyle?: React.CSSProperties;
  /** Tampilkan kapsul lembut di belakang subjudul (opsional, cocok untuk judul bab transisi) */
  taglinePill?: boolean;
  style?: React.CSSProperties;
};

/**
 * ArunaPadaLockup — Gabungan ikon `ArunaPadaIcon` dengan wordmark Fredoka Bold
 * "Aruna Pada" dan subjudul opsional "Langkah Kecil, Belajar Pelan".
 */
export const ArunaPadaLockup: React.FC<ArunaPadaLockupProps> = ({
  layout = "horizontal",
  showTagline = true,
  tagline = BRAND_TYPOGRAPHY.tagline,
  showCircleBg = true,
  iconSize,
  titleSize,
  taglineSize,
  iconAnimation,
  textStyle,
  taglinePill = false,
  style,
}) => {
  const isHorizontal = layout === "horizontal";
  const resolvedIconSize = iconSize ?? (isHorizontal ? 156 : 180);
  const resolvedTitleSize = titleSize ?? (isHorizontal ? 86 : 70);
  const resolvedTaglineSize = taglineSize ?? (isHorizontal ? 25 : 24);

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: isHorizontal ? "row" : "column",
        alignItems: "center",
        gap: isHorizontal ? 26 : 18,
        ...style,
      }}
    >
      <ArunaPadaIcon
        showCircleBg={showCircleBg}
        size={resolvedIconSize}
        animation={iconAnimation}
        style={{ flexShrink: 0 }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: isHorizontal ? "flex-start" : "center",
          textAlign: isHorizontal ? "left" : "center",
          ...textStyle,
        }}
      >
        <div
          style={{
            fontFamily: BRAND_TYPOGRAPHY.fontFamily,
            fontSize: resolvedTitleSize,
            fontWeight: BRAND_TYPOGRAPHY.weights.bold,
            color: BRAND_PALETTE.cocoaInk,
            lineHeight: 1.04,
            letterSpacing: "0.01em",
            textShadow: "0 4px 0 rgba(246, 169, 146, 0.24)",
            whiteSpace: "nowrap",
          }}
        >
          {BRAND_TYPOGRAPHY.channelName}
        </div>

        {showTagline && (
          <div
            style={{
              marginTop: isHorizontal ? 8 : 14,
              fontFamily: BRAND_TYPOGRAPHY.fontFamily,
              fontSize: resolvedTaglineSize,
              fontWeight: BRAND_TYPOGRAPHY.weights.semibold,
              color: taglinePill
                ? BRAND_PALETTE.cocoaInk
                : BRAND_PALETTE.support.mutedCocoa,
              lineHeight: 1.25,
              letterSpacing: "0.015em",
              whiteSpace: "nowrap",
              ...(taglinePill
                ? {
                    backgroundColor: BRAND_PALETTE.support.cloudSoft,
                    border: `3px solid ${BRAND_PALETTE.softSage}`,
                    borderRadius: 999,
                    padding: "8px 28px",
                  }
                : {}),
            }}
          >
            {tagline}
          </div>
        )}
      </div>
    </div>
  );
};
