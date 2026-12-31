import React from "react";
import {
  Html5Audio,
  getStaticFiles,
  interpolate,
  staticFile,
} from "remotion";

export function normalizePublicPath(filePath: string): string {
  return filePath.replace(/\\/g, "/").replace(/^\/+/, "");
}

/**
 * Mengecek secara sinkron apakah file benar-benar ada di folder `public/`
 * menggunakan daftar static files Remotion (tanpa memicu 404/delayRender hang).
 */
export function hasStaticAudioFile(relativePublicPath: string): boolean {
  const target = normalizePublicPath(relativePublicPath);
  const files = getStaticFiles();
  return files.some(
    (file) =>
      normalizePublicPath(file.name) === target && file.sizeInBytes > 0,
  );
}

export type SafeAudioProps = {
  /** Path relatif terhadap folder public/, misal "audio/sfx/sfx_cat.mp3" */
  src: string;
  /** Volume dasar (0..1) atau kurva volume berbasis frame lokal */
  volume?: number | ((frame: number) => number);
  /** Jika true (default), tidak merender audio saat file belum tersedia agar Studio tidak crash */
  enableMissingAudioFallback?: boolean;
  /** Putar berulang (berguna untuk BGM) */
  loop?: boolean;
  /** Label track di timeline Remotion Studio */
  name?: string;
  /** Fade-in lembut (dalam frame) dari 0 ke volume dasar */
  fadeInFrames?: number;
  /** Fade-out lembut (dalam frame) di akhir `durationInFrames` */
  fadeOutFrames?: number;
  /** Total durasi klip dalam frame (diperlukan jika menggunakan `fadeOutFrames`) */
  durationInFrames?: number;
  /** Mulai audio dari frame tertentu */
  startFrom?: number;
  /** Akhiri audio pada frame tertentu */
  endAt?: number;
};

/**
 * SafeAudio — Pembungkus `<Html5Audio>` Remotion yang aman terhadap file audio
 * yang belum diisi saat pratinjau visual, serta mendukung fade-in/fade-out halus.
 */
export const SafeAudio: React.FC<SafeAudioProps> = ({
  src,
  volume = 1,
  enableMissingAudioFallback = true,
  loop = false,
  name,
  fadeInFrames = 0,
  fadeOutFrames = 0,
  durationInFrames,
  startFrom,
  endAt,
}) => {
  const normalized = normalizePublicPath(src);

  if (enableMissingAudioFallback && !hasStaticAudioFile(normalized)) {
    return null;
  }

  const resolvedVolume: number | ((f: number) => number) =
    typeof volume === "function"
      ? volume
      : fadeInFrames > 0 || (fadeOutFrames > 0 && durationInFrames)
        ? (f: number) => {
            let mult = 1;
            if (fadeInFrames > 0) {
              mult *= interpolate(f, [0, fadeInFrames], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
            }
            if (
              fadeOutFrames > 0 &&
              durationInFrames !== undefined &&
              durationInFrames > 0
            ) {
              const fadeStart = Math.max(0, durationInFrames - fadeOutFrames);
              mult *= interpolate(f, [fadeStart, durationInFrames], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
            }
            return volume * mult;
          }
        : volume;

  return (
    <Html5Audio
      src={staticFile(normalized)}
      volume={resolvedVolume}
      loop={loop}
      loopVolumeCurveBehavior="extend"
      name={name ?? normalized}
      trimBefore={startFrom}
      trimAfter={endAt}
    />
  );
};
