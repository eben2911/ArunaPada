import type {
  S2BodyHighlight,
  S2CharacterAction,
  S2CharacterExpression,
  S2MirrorSubPose,
  WarmRoomMood,
} from "../../season2/components";

export type S2EpisodeId =
  | "S2E1-AnggotaTubuh"
  | "S2E2-AyoBergerak"
  | "S2E3-Pancaindra"
  | "S2E4-PermainanCermin"
  | "S2E5-WarnaBentukNyata";

export type S2EpisodeSlug = "s2e1" | "s2e2" | "s2e3" | "s2e4" | "s2e5";

export type S2SfxCue = {
  /** Path relatif di dalam public/, mis. "audio/sfx/sfx_pop.mp3" */
  file: string;
  /** Offset waktu dalam detik sejak awal segmen */
  offsetSec: number;
  /** Pengali volume terhadap AUDIO_VOLUME.sfx (default 1.0) */
  volumeScale?: number;
};

export type S2AudioSegment = {
  /** ID unik segmen VO, mis. "s2e1_01" */
  id: string;
  /** Kunci logis segmen untuk pemetaan koreografi visual */
  segmentKey: string;
  /** Bagian episode */
  section: "intro" | "learn" | "review" | "outro";
  /** Indeks topik utama (0..4 atau 0..3; -1 untuk intro, 99 untuk review/outro) */
  topicIndex: number;
  /** Teks dialog VO bahasa Indonesia ramah balita (siap generate Google AI Studio TTS) */
  text: string;
  /** Petunjuk gaya bicara untuk Google AI Studio TTS */
  styleHint: string;
  /** Timestamp mulai segmen (detik) */
  startSec: number;
  /** Estimasi durasi ucapan VO (detik) saat TTS final belum tersedia */
  estimatedDurationSec: number;
  /** Durasi aktual VO (detik) setelah diukur oleh ffprobe / prepare_audio.mjs */
  actualDurationSec: number | null;
  /** Jeda respons balita tenang setelah kalimat (2–3 detik) */
  pauseAfterSec: number;
  /** Path relatif file audio TTS di public/ */
  ttsPublicPath: string;
  /** Daftar cue SFX lembut di dalam segmen ini */
  sfxCues: S2SfxCue[];
};

export type S2AudioManifest = {
  episodeId: S2EpisodeId;
  slug: S2EpisodeSlug;
  title: string;
  subtitle: string;
  fps: number;
  targetDurationSec: number;
  totalDurationSec: number;
  totalDurationInFrames: number;
  outroStartSec: number;
  voice: string;
  /** Path track audio gabungan hasil scripts/prepare_audio.mjs (opsional jika sudah dibuat) */
  mixedTrackPublicPath: string;
  bgmTrack: string;
  outroBgmTrack: string;
  hasFinalTts: boolean;
  segments: S2AudioSegment[];
};

export type S2SegmentVisualCue = {
  milaExpression: S2CharacterExpression;
  milaAction: S2CharacterAction;
  boboExpression: S2CharacterExpression;
  boboAction: S2CharacterAction;
  mirrorSubPose?: S2MirrorSubPose;
  highlightPart?: S2BodyHighlight;
  /** Daftar path SVG relatif di public/svg/s2/... yang ditampilkan di tengah panggung */
  props?: string[];
  /** Untuk S2E5: fase transformasi bentuk ke benda nyata */
  morphPhase?: "silhouette" | "highlight" | "real";
  morphRealProp?: string;
  morphShapeType?: "circle" | "square" | "triangle" | "rectangle";
  /** Label 1–3 kata besar ramah balita di WordBadge */
  badgeWord?: string;
  badgeColor?: string;
  /** Tampilkan indikator visual tenang saat jeda respons balita 2–3 detik */
  showResponseCue?: boolean;
};

export type S2EpisodeVisualConfig = {
  episodeId: S2EpisodeId;
  slug: S2EpisodeSlug;
  episodeNumber: number;
  openingSubtitle: string;
  manifestPublicPath: string;
  roomMood: WarmRoomMood;
  accentColor: string;
  totalTopics: number;
  progressLabel: string;
  /** Daftar kartu/properti ulasan untuk segmen review */
  reviewProps: Array<{ path: string; label: string; color: string }>;
  /** Peta koreografi visual per segmentKey */
  visualsBySegmentKey: Record<string, S2SegmentVisualCue>;
};
