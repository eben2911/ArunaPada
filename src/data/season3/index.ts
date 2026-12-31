import s3e1ManifestRaw from "./s3e1/audio_manifest.json";
import s3e2ManifestRaw from "./s3e2/audio_manifest.json";
import s3e3ManifestRaw from "./s3e3/audio_manifest.json";
import s3e4ManifestRaw from "./s3e4/audio_manifest.json";
import s3e5ManifestRaw from "./s3e5/audio_manifest.json";
import type { S3AudioManifest, S3EpisodeId } from "./types";

export const S3_DEFAULT_MANIFESTS: Record<S3EpisodeId, S3AudioManifest> = {
  "S3E1-NamaKendaraan": s3e1ManifestRaw as S3AudioManifest,
  "S3E2-LampuLaluLintas": s3e2ManifestRaw as S3AudioManifest,
  "S3E3-PekerjaanSeragam": s3e3ManifestRaw as S3AudioManifest,
  "S3E4-TempatUmum": s3e4ManifestRaw as S3AudioManifest,
  "S3E5-MengenalAlam": s3e5ManifestRaw as S3AudioManifest,
};

export const S3_EPISODE_IDS: readonly S3EpisodeId[] = [
  "S3E1-NamaKendaraan",
  "S3E2-LampuLaluLintas",
  "S3E3-PekerjaanSeragam",
  "S3E4-TempatUmum",
  "S3E5-MengenalAlam",
];

export * from "./types";
