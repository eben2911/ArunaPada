import type { S2CharacterAction, S2CharacterExpression } from "../../season2/components/MilaRig";
import type { Season3BackdropTheme } from "../../season3/Season3Backdrop";
import type { S3MotionPreset, S3ReviewCardItem } from "../../season3/Season3MotionStage";

export type S3EpisodeId =
  | "S3E1-NamaKendaraan"
  | "S3E2-LampuLaluLintas"
  | "S3E3-PekerjaanSeragam"
  | "S3E4-TempatUmum"
  | "S3E5-MengenalAlam";

export type S3EpisodeSlug = "s3e1" | "s3e2" | "s3e3" | "s3e4" | "s3e5";

export type S3SfxCue = {
  /** Path relatif di dalam public/, mis. "audio/sfx/s3/sfx_car_horn_soft.mp3" */
  file: string;
  /** Offset waktu dari awal segmen dalam detik */
  offsetSec: number;
  /** Skala volume relatif terhadap AUDIO_VOLUME.sfx */
  volumeScale?: number;
};

export type S3AudioSegment = {
  /** ID unik segmen VO, mis. "s3e1_01" */
  id: string;
  /** Kunci semantik segmen untuk sinkronisasi visual */
  segmentKey: string;
  /** Kategori bagian episode */
  section: "intro" | "learn" | "quiz" | "review" | "outro";
  /** Indeks topik (0..totalTopics-1), -1 untuk intro, 99 untuk quiz/review/outro */
  topicIndex: number;
  /** Teks dialog VO bahasa Indonesia ramah balita */
  text: string;
  /** Catatan gaya penyampaian TTS Mila (Sulafat) */
  styleHint: string;
  /** Timestamp mulai dalam detik (disinkronkan oleh prepare_audio_s3.mjs) */
  startSec: number;
  /** Estimasi durasi ucapan VO sebelum TTS diukur */
  estimatedDurationSec: number;
  /** Durasi aktual dari ffprobe (null jika masih memakai placeholder) */
  actualDurationSec: number | null;
  /** Jeda respons balita setelah ucapan VO (detik) */
  pauseAfterSec: number;
  /** Path relatif file WAV mentah di cache lokal (di luar Git), mis. "cache/tts/s3/s3e1/s3e1_01.wav" */
  ttsCachePath: string;
  /** Daftar efek suara pendukung di segmen ini */
  sfxCues: S3SfxCue[];
};

export type S3AudioManifest = {
  episodeId: S3EpisodeId;
  slug: S3EpisodeSlug;
  title: string;
  subtitle: string;
  fps: number;
  targetDurationSec: number;
  totalDurationSec: number;
  totalDurationInFrames: number;
  /** Durasi aktual file master MP3 hasil ffprobe (untuk menjamin outro tidak terpotong) */
  mixedAudioDurationSec: number | null;
  mixedAudioDurationInFrames: number | null;
  outroStartSec: number;
  voice: string;
  /** Path relatif di public/ untuk 1 track master audio (-14 LUFS) */
  mixedTrackPublicPath: string;
  bgmTrack: string;
  outroBgmTrack: string;
  hasFinalTts: boolean;
  realVoCount: number;
  placeholderVoCount: number;
  segments: S3AudioSegment[];
};

export type S3SegmentVisualCue = {
  milaExpression: S2CharacterExpression;
  milaAction: S2CharacterAction;
  boboExpression: S2CharacterExpression;
  boboAction: S2CharacterAction;
  /** Preset gerak panggung tengah Season 3 */
  motionPreset?: S3MotionPreset;
  /** Path SVG utama di public/ */
  primaryProp?: string;
  /** Path SVG pendamping opsional di public/ */
  secondaryProp?: string;
  /** Label opsional di kartu alat pendamping (Ep 3) */
  secondaryLabel?: string;
  /** Sorotan warna lampu untuk segmen latihan mini Ep 2 */
  quizHighlight?: "red" | "yellow" | "green";
  /** Kata kunci WordBadge besar di atas tengah */
  badgeWord?: string;
  /** Warna aksen WordBadge & aura */
  badgeColor?: string;
  /** Tampilkan SoundWaveCue lembut selama jeda respons balita */
  showResponseCue?: boolean;
};

export type S3EpisodeVisualConfig = {
  episodeId: S3EpisodeId;
  slug: S3EpisodeSlug;
  episodeNumber: number;
  openingSubtitle: string;
  manifestPublicPath: string;
  backdropTheme: Season3BackdropTheme;
  accentColor: string;
  totalTopics: number;
  progressLabel: string;
  sequentialReviewHighlight: boolean;
  reviewItems: readonly S3ReviewCardItem[];
  visualsBySegmentKey: Record<string, S3SegmentVisualCue>;
};
