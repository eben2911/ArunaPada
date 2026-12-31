/**
 * Standar mixing audio dan loudness untuk video edukasi balita (< 4 tahun).
 * Menjaga suara narator selalu paling jelas sementara musik dan SFX tetap lembut
 * agar tidak mengagetkan atau melelahkan pendengaran balita.
 */

export const AUDIO_VOLUME = {
  /** Suara narator Mila (utama dan paling jelas) */
  tts: 1.0,
  /** Efek suara hewan, reaksi Bobo, dan transisi (jelas tapi tidak tajam) */
  sfx: 0.65,
  /** Musik latar lembut di belakang narasi */
  bgm: 0.15,
} as const;

/**
 * Standar loudness YouTube ramah balita (digunakan oleh scripts/normalize-audio.ts).
 */
export const AUDIO_LOUDNESS = {
  targetLufs: -14,
  truePeakDb: -1.5,
  loudnessRange: 11,
  sampleRateHz: 48000,
} as const;

/**
 * Durasi fade halus (dalam frame pada 30 fps) agar audio masuk/keluar secara lembut.
 */
export const AUDIO_FADE_FRAMES = {
  bgmFadeIn: 30, // 1 detik
  bgmFadeOut: 45, // 1.5 detik
  sfxSoftFade: 3, // 0.1 detik untuk mencegah klik audio
} as const;

export type AudioManifestItem = {
  id: string;
  file: string;
  publicPath: string;
  text: string;
  styleHint?: string;
  durationInSeconds: number;
  durationInFrames: number;
};

export type AudioManifest = {
  generatedAt: string;
  model: string;
  voice: string;
  fps: number;
  format: "wav" | "mp3";
  totalDurationInSeconds: number;
  totalDurationInFrames: number;
  items: AudioManifestItem[];
};
