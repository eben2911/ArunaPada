import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { BRAND_PALETTE } from "../design/brandTheme";
import {
  ArunaPadaBumper3s,
  BUMPER_3S_DURATION_FRAMES,
  type ArunaPadaBumperMode,
} from "./ArunaPadaBumper3s";
import { ChannelCornerLogo } from "./ChannelCornerLogo";

export type EpisodeOpeningOptions = {
  /** Sertakan bumper logo Aruna Pada 3 detik (90 frame) di awal video */
  includeOpeningBumper?: boolean;
  /** Subjudul yang tampil di bumper opening (default: judul episode) */
  openingSubtitle?: string;
  /** Mode bumper opening ('intro' atau 'transition') */
  openingMode?: ArunaPadaBumperMode;
  /** Tampilkan logo Aruna Pada lembut di pojok kiri atas sepanjang episode */
  showCornerLogo?: boolean;
};

export type EpisodeWithOpeningProps = EpisodeOpeningOptions & {
  /** Fallback aman bila file audio belum tersedia */
  enableMissingAudioFallback?: boolean;
  /** Konten komponen episode utama */
  children: React.ReactNode;
};

/**
 * EpisodeWithOpening — Pembungkus modular yang menggabungkan bumper opening
 * "Aruna Pada" tepat 3 detik (90 frame @ 30 fps) di awal setiap episode serta
 * logo channel "Aruna Pada" di pojok kiri atas sepanjang episode utama.
 * Komponen episode inti (Episode1–Episode5) tetap bersih & tidak berubah
 * sehingga bisa dipakai langsung saat kompilasi dengan transisi antar episode.
 */
export const EpisodeWithOpening: React.FC<EpisodeWithOpeningProps> = ({
  includeOpeningBumper = true,
  openingSubtitle,
  openingMode = "intro",
  showCornerLogo = true,
  enableMissingAudioFallback = true,
  children,
}) => {
  if (!includeOpeningBumper) {
    return (
      <AbsoluteFill>
        {children}
        {showCornerLogo && <ChannelCornerLogo />}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND_PALETTE.morningCream }}>
      <Sequence
        durationInFrames={BUMPER_3S_DURATION_FRAMES}
        name="Opening: Aruna Pada Bumper 3s"
      >
        <ArunaPadaBumper3s
          subtitle={openingSubtitle}
          mode={openingMode}
          withAudio
          enableMissingAudioFallback={enableMissingAudioFallback}
        />
      </Sequence>

      <Sequence from={BUMPER_3S_DURATION_FRAMES} name="Main Episode">
        <AbsoluteFill>
          {children}
          {showCornerLogo && <ChannelCornerLogo />}
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
