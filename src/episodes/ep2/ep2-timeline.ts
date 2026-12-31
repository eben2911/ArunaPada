import type { ColorBallColor } from "../../assets/objects";
import type { SpeechWindow } from "../../components/animations/SpeakingMouth";
import type { AudioManifest } from "../../design/audioConfig";
import { VIDEO_CONFIG } from "../../design/palette";

export type Ep2LineId =
  | "ep2_01"
  | "ep2_02"
  | "ep2_03"
  | "ep2_04"
  | "ep2_05"
  | "ep2_06"
  | "ep2_07"
  | "ep2_08"
  | "ep2_09"
  | "ep2_10"
  | "ep2_11"
  | "ep2_12"
  | "ep2_13"
  | "ep2_14"
  | "ep2_15"
  | "ep2_16"
  | "ep2_17"
  | "ep2_18"
  | "ep2_19"
  | "ep2_20"
  | "ep2_21"
  | "ep2_22"
  | "ep2_23"
  | "ep2_24";

export type Ep2HiderObjectId =
  | "blueBucket"
  | "apple"
  | "rubberDuck"
  | "greenBush";

export type Ep2Side = "left" | "right";

export type Ep2RoundConfig = {
  roundIndex: 1 | 2 | 3 | 4;
  targetColor: ColorBallColor;
  badgeWord: "MERAH" | "KUNING" | "BIRU" | "HIJAU";
  leftObject: Ep2HiderObjectId;
  rightObject: Ep2HiderObjectId;
  wrongSide: Ep2Side;
  correctSide: Ep2Side;
  celebrationPose: "clap" | "jump";
  introLineId: Ep2LineId;
  peekWrongLineId: Ep2LineId;
  revealLineId: Ep2LineId;
  celebrationLineId: Ep2LineId;
};

/**
 * Konfigurasi data-driven untuk 4 putaran mencari bola warna Episode 2.
 */
export const EP2_ROUNDS_CONFIG: readonly [
  Ep2RoundConfig,
  Ep2RoundConfig,
  Ep2RoundConfig,
  Ep2RoundConfig,
] = [
  {
    roundIndex: 1,
    targetColor: "red",
    badgeWord: "MERAH",
    leftObject: "blueBucket",
    rightObject: "apple",
    wrongSide: "left",
    correctSide: "right",
    celebrationPose: "clap",
    introLineId: "ep2_04",
    peekWrongLineId: "ep2_05",
    revealLineId: "ep2_06",
    celebrationLineId: "ep2_07",
  },
  {
    roundIndex: 2,
    targetColor: "yellow",
    badgeWord: "KUNING",
    leftObject: "rubberDuck",
    rightObject: "greenBush",
    wrongSide: "right",
    correctSide: "left",
    celebrationPose: "jump",
    introLineId: "ep2_08",
    peekWrongLineId: "ep2_09",
    revealLineId: "ep2_10",
    celebrationLineId: "ep2_11",
  },
  {
    roundIndex: 3,
    targetColor: "blue",
    badgeWord: "BIRU",
    leftObject: "apple",
    rightObject: "blueBucket",
    wrongSide: "left",
    correctSide: "right",
    celebrationPose: "clap",
    introLineId: "ep2_12",
    peekWrongLineId: "ep2_13",
    revealLineId: "ep2_14",
    celebrationLineId: "ep2_15",
  },
  {
    roundIndex: 4,
    targetColor: "green",
    badgeWord: "HIJAU",
    leftObject: "rubberDuck",
    rightObject: "greenBush",
    wrongSide: "left",
    correctSide: "right",
    celebrationPose: "jump",
    introLineId: "ep2_16",
    peekWrongLineId: "ep2_17",
    revealLineId: "ep2_18",
    celebrationLineId: "ep2_19",
  },
];

export const EP2_AUDIO = {
  manifestPublicPath: "audio/tts/ep2/audio-manifest.json",
  ttsDir: "audio/tts/ep2",
  bgm: {
    playfulSoft: "audio/bgm/bgm_playful_soft.mp3",
    calmOutro: "audio/bgm/bgm_calm_outro.mp3",
  },
  sfx: {
    pop: "audio/sfx/sfx_pop.mp3",
    boboHmm: "audio/sfx/sfx_bobo_hmm.mp3",
    boboBoing: "audio/sfx/sfx_bobo_boing.mp3",
    sparkleCorrect: "audio/sfx/sfx_sparkle_correct.mp3",
  },
} as const;

/**
 * Estimasi durasi fallback tiap baris dialog (detik) saat
 * `public/audio/tts/ep2/audio-manifest.json` belum tersedia.
 * Total keseluruhan episode fallback tepat 180.0 detik (5400 frame @ 30 fps).
 */
export const EP2_FALLBACK_SECONDS: Record<Ep2LineId, number> = {
  ep2_01: 5.2,
  ep2_02: 5.2,
  ep2_03: 5.5,
  ep2_04: 5.4,
  ep2_05: 6.0,
  ep2_06: 5.8,
  ep2_07: 5.4,
  ep2_08: 5.4,
  ep2_09: 6.0,
  ep2_10: 5.8,
  ep2_11: 5.4,
  ep2_12: 5.4,
  ep2_13: 6.0,
  ep2_14: 5.8,
  ep2_15: 5.4,
  ep2_16: 5.4,
  ep2_17: 6.0,
  ep2_18: 5.8,
  ep2_19: 5.4,
  ep2_20: 6.5,
  ep2_21: 5.4,
  ep2_22: 5.4,
  ep2_23: 6.2,
  ep2_24: 5.0,
};

export type Ep2TimedLine = {
  id: Ep2LineId;
  src: string;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
};

export type Ep2TimedSfx = {
  key: string;
  src: string;
  startFrame: number;
  durationInFrames: number;
};

export type ColorRoundTimeline = Ep2RoundConfig & {
  startFrame: number;
  endFrame: number;
  objectsAppearFrame: number;
  introLine: Ep2TimedLine;
  peekWrongLine: Ep2TimedLine;
  boboHmmFrame: number;
  guessStart: number;
  guessEnd: number;
  ballRevealFrame: number;
  revealLine: Ep2TimedLine;
  collectedFrame: number;
  celebrationLine: Ep2TimedLine;
};

export type Ep2Timeline = {
  fps: number;
  usedManifest: boolean;
  totalDurationInFrames: number;
  bgmCrossfadeFrames: number;
  intro: {
    startFrame: number;
    endFrame: number;
    ballsRollStartFrame: number;
    line1: Ep2TimedLine;
    line2: Ep2TimedLine;
    line3: Ep2TimedLine;
  };
  rounds: readonly [
    ColorRoundTimeline,
    ColorRoundTimeline,
    ColorRoundTimeline,
    ColorRoundTimeline,
  ];
  review: {
    startFrame: number;
    endFrame: number;
    recapLine: Ep2TimedLine;
    quizPromptLine: Ep2TimedLine;
    guessStart: number;
    guessEnd: number;
    answerRevealFrame: number;
    answerLine: Ep2TimedLine;
  };
  outro: {
    startFrame: number;
    endFrame: number;
    thanksLine: Ep2TimedLine;
    byeLine: Ep2TimedLine;
  };
  allLines: readonly Ep2TimedLine[];
  speechWindows: readonly SpeechWindow[];
  sfxEvents: readonly Ep2TimedSfx[];
};

const secToFrames = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);

/**
 * Membangun seluruh timeline 7 segmen Episode 2 secara dinamis.
 * Otomatis menggunakan durasi aktual dari `audio-manifest.json` jika tersedia,
 * atau fallback 180 detik (5400 frame) bila manifest belum dibuat.
 */
export function buildEp2Timeline(
  manifest?: AudioManifest | null,
  fps: number = VIDEO_CONFIG.fps,
): Ep2Timeline {
  const manifestMap = new Map(
    (manifest?.items ?? []).map((item) => [item.id, item]),
  );

  const getLineSpec = (
    id: Ep2LineId,
  ): { src: string; durationInFrames: number } => {
    const found = manifestMap.get(id);
    if (found && found.durationInFrames > 0) {
      return {
        src: found.publicPath,
        durationInFrames: found.durationInFrames,
      };
    }
    return {
      src: `${EP2_AUDIO.ttsDir}/${id}.wav`,
      durationInFrames: secToFrames(EP2_FALLBACK_SECONDS[id], fps),
    };
  };

  let cursor = 0;
  const allLines: Ep2TimedLine[] = [];
  const sfxEvents: Ep2TimedSfx[] = [];

  const placeLine = (id: Ep2LineId): Ep2TimedLine => {
    const spec = getLineSpec(id);
    const line: Ep2TimedLine = {
      id,
      src: spec.src,
      startFrame: cursor,
      endFrame: cursor + spec.durationInFrames,
      durationInFrames: spec.durationInFrames,
    };
    cursor = line.endFrame;
    allLines.push(line);
    return line;
  };

  const addSfx = (
    key: string,
    src: string,
    startFrame: number,
    durationSec: number = 1.6,
  ): void => {
    sfxEvents.push({
      key,
      src,
      startFrame,
      durationInFrames: secToFrames(durationSec, fps),
    });
  };

  // =========================================================================
  // SEGMEN 1: INTRO (19.0 detik pada fallback)
  // =========================================================================
  const introStart = cursor;
  cursor += secToFrames(1.0, fps);
  const introLine1 = placeLine("ep2_01");
  cursor += secToFrames(0.5, fps);

  const ballsRollStartFrame = cursor;
  addSfx("intro_balls_roll_pop", EP2_AUDIO.sfx.pop, ballsRollStartFrame + 12, 1.0);
  const introLine2 = placeLine("ep2_02");
  cursor += secToFrames(0.6, fps);

  const introLine3 = placeLine("ep2_03");
  cursor += secToFrames(1.0, fps);
  const introEnd = cursor;

  // =========================================================================
  // SEGMEN 2–5: 4 PUTARAN BOLA WARNA (DATA-DRIVEN)
  // =========================================================================
  const builtRounds = EP2_ROUNDS_CONFIG.map((cfg): ColorRoundTimeline => {
    const startFrame = cursor;

    // 1. Kedua objek penyembunyi muncul lembut (sfx_pop)
    const objectsAppearFrame = cursor;
    addSfx(`r${cfg.roundIndex}_objects_pop`, EP2_AUDIO.sfx.pop, objectsAppearFrame, 1.0);
    cursor += secToFrames(1.0, fps);

    // Dialog pengenalan warna & 2 objek
    const introLine = placeLine(cfg.introLineId);

    // 2. Bobo mendekat & peek ke objek yang salah, lalu bingung + sfx_bobo_hmm
    const peekWrongLine = placeLine(cfg.peekWrongLineId);
    const boboHmmFrame =
      peekWrongLine.startFrame +
      Math.round(peekWrongLine.durationInFrames * 0.45);
    addSfx(
      `r${cfg.roundIndex}_bobo_hmm`,
      EP2_AUDIO.sfx.boboHmm,
      boboHmmFrame,
      1.2,
    );

    // 3. Jeda interaktif minimal 3 detik (105 frame = 3.5 detik) + GentleWiggle objek benar
    const guessStart = cursor;
    cursor += secToFrames(3.5, fps);
    const guessEnd = cursor;

    // 4. Reveal bola warna melompat keluar dari balik objek benar + WordBadge + pop + sparkle
    const ballRevealFrame = cursor;
    addSfx(`r${cfg.roundIndex}_reveal_pop`, EP2_AUDIO.sfx.pop, ballRevealFrame, 1.0);
    addSfx(
      `r${cfg.roundIndex}_reveal_sparkle`,
      EP2_AUDIO.sfx.sparkleCorrect,
      ballRevealFrame + secToFrames(0.25, fps),
      1.8,
    );
    cursor += secToFrames(0.9, fps);
    const revealLine = placeLine(cfg.revealLineId);

    // 5. Selebrasi Bobo & bola bertambah ke BallCollectionHud
    const collectedFrame = cursor;
    addSfx(
      `r${cfg.roundIndex}_celebrate_boing`,
      EP2_AUDIO.sfx.boboBoing,
      collectedFrame + secToFrames(0.15, fps),
      1.2,
    );
    const celebrationLine = placeLine(cfg.celebrationLineId);

    cursor += secToFrames(2.25, fps);
    const endFrame = cursor;

    return {
      ...cfg,
      startFrame,
      endFrame,
      objectsAppearFrame,
      introLine,
      peekWrongLine,
      boboHmmFrame,
      guessStart,
      guessEnd,
      ballRevealFrame,
      revealLine,
      collectedFrame,
      celebrationLine,
    };
  });

  const rounds: Ep2Timeline["rounds"] = [
    builtRounds[0],
    builtRounds[1],
    builtRounds[2],
    builtRounds[3],
  ];

  // =========================================================================
  // SEGMEN 6: TINJAUAN CEPAT & TEBAKAN TERAKHIR (JAWABAN: MERAH)
  // =========================================================================
  const reviewStart = cursor;
  const recapLine = placeLine("ep2_20");
  cursor += secToFrames(0.7, fps);

  const quizPromptLine = placeLine("ep2_21");
  const reviewGuessStart = cursor;
  addSfx(
    "review_bobo_hmm",
    EP2_AUDIO.sfx.boboHmm,
    reviewGuessStart + secToFrames(0.4, fps),
    1.2,
  );
  // Jeda interaktif 4.0 detik (120 frame >= 90 frame)
  cursor += secToFrames(4.0, fps);
  const reviewGuessEnd = cursor;

  const answerRevealFrame = cursor;
  addSfx(
    "review_sparkle_correct",
    EP2_AUDIO.sfx.sparkleCorrect,
    answerRevealFrame,
    1.8,
  );
  addSfx(
    "review_bobo_boing",
    EP2_AUDIO.sfx.boboBoing,
    answerRevealFrame + secToFrames(0.3, fps),
    1.2,
  );
  const answerLine = placeLine("ep2_22");
  cursor += secToFrames(2.0, fps);
  const reviewEnd = cursor;

  // =========================================================================
  // SEGMEN 7: OUTRO (CROSSFADE BGM 2 DETIK KE BGM CALM OUTRO)
  // =========================================================================
  const outroStart = cursor;
  cursor += secToFrames(1.0, fps);
  const thanksLine = placeLine("ep2_23");
  cursor += secToFrames(0.8, fps);
  const byeLine = placeLine("ep2_24");
  cursor += secToFrames(3.0, fps); // Penutup tenang + fade-out BGM 2 detik terakhir
  const outroEnd = cursor;

  const speechWindows: SpeechWindow[] = allLines.map((line) => ({
    startFrame: line.startFrame,
    endFrame: line.endFrame,
  }));

  return {
    fps,
    usedManifest: manifestMap.size > 0,
    totalDurationInFrames: outroEnd,
    bgmCrossfadeFrames: secToFrames(2.0, fps), // 60 frame (2 detik)
    intro: {
      startFrame: introStart,
      endFrame: introEnd,
      ballsRollStartFrame,
      line1: introLine1,
      line2: introLine2,
      line3: introLine3,
    },
    rounds,
    review: {
      startFrame: reviewStart,
      endFrame: reviewEnd,
      recapLine,
      quizPromptLine,
      guessStart: reviewGuessStart,
      guessEnd: reviewGuessEnd,
      answerRevealFrame,
      answerLine,
    },
    outro: {
      startFrame: outroStart,
      endFrame: outroEnd,
      thanksLine,
      byeLine,
    },
    allLines,
    speechWindows,
    sfxEvents,
  };
}
