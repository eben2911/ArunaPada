import type { SpeechWindow } from "../../components/animations/SpeakingMouth";
import type { AudioManifest } from "../../design/audioConfig";
import { PALETTE, VIDEO_CONFIG } from "../../design/palette";

export type Ep4LineId =
  | "ep4_01"
  | "ep4_02"
  | "ep4_03"
  | "ep4_04"
  | "ep4_05"
  | "ep4_06"
  | "ep4_07"
  | "ep4_08"
  | "ep4_09"
  | "ep4_10"
  | "ep4_11"
  | "ep4_12"
  | "ep4_13"
  | "ep4_14"
  | "ep4_15"
  | "ep4_16"
  | "ep4_17"
  | "ep4_18"
  | "ep4_19"
  | "ep4_20"
  | "ep4_21"
  | "ep4_22"
  | "ep4_23"
  | "ep4_24";

export type Ep4FruitId = "watermelon" | "banana" | "apple" | "strawberry";

export const EP4_AUDIO = {
  manifestPublicPath: "audio/tts/ep4/audio-manifest.json",
  ttsDir: "audio/tts/ep4",
  bgm: {
    playfulSoft: "audio/bgm/bgm_playful_soft.mp3",
    calmOutro: "audio/bgm/bgm_calm_outro.mp3",
  },
  sfx: {
    stomachGrowl: "audio/sfx/sfx_stomach_growl.mp3",
    pop: "audio/sfx/sfx_pop.mp3",
    boboHmm: "audio/sfx/sfx_bobo_hmm.mp3",
    boboBoing: "audio/sfx/sfx_bobo_boing.mp3",
    sparkleCorrect: "audio/sfx/sfx_sparkle_correct.mp3",
  },
} as const;

export type Ep4RoundConfig = {
  roundIndex: 1 | 2 | 3 | 4;
  fruit: Ep4FruitId;
  count: 1 | 2 | 3 | 4;
  badgeWord: "1 SEMANGKA" | "2 PISANG" | "3 APEL" | "4 STROBERI";
  accentColor: string;
  auraColor: string;
  celebrationPose: "clap" | "jump";
  introLineId: Ep4LineId;
  peekLineId: Ep4LineId;
  countLineId: Ep4LineId;
  celebrationLineId: Ep4LineId;
  /** Jendela proporsi (0..1) di dalam countLine saat hitungan "Satu... dua..." terjadi */
  countWindowStartRatio: number;
  countWindowEndRatio: number;
};

/**
 * Konfigurasi data-driven 4 putaran berhitung buah 1–4 (Episode 4).
 */
export const EP4_ROUNDS_CONFIG: readonly [
  Ep4RoundConfig,
  Ep4RoundConfig,
  Ep4RoundConfig,
  Ep4RoundConfig,
] = [
  {
    roundIndex: 1,
    fruit: "watermelon",
    count: 1,
    badgeWord: "1 SEMANGKA",
    accentColor: PALETTE.accents.coralRose,
    auraColor: PALETTE.accents.blushPink,
    celebrationPose: "clap",
    introLineId: "ep4_04",
    peekLineId: "ep4_05",
    countLineId: "ep4_06",
    celebrationLineId: "ep4_07",
    countWindowStartRatio: 0.08,
    countWindowEndRatio: 0.32,
  },
  {
    roundIndex: 2,
    fruit: "banana",
    count: 2,
    badgeWord: "2 PISANG",
    accentColor: PALETTE.accents.butterYellow,
    auraColor: PALETTE.environment.sunlightButter,
    celebrationPose: "clap",
    introLineId: "ep4_08",
    peekLineId: "ep4_09",
    countLineId: "ep4_10",
    celebrationLineId: "ep4_11",
    countWindowStartRatio: 0.22,
    countWindowEndRatio: 0.56,
  },
  {
    roundIndex: 3,
    fruit: "apple",
    count: 3,
    badgeWord: "3 APEL",
    accentColor: PALETTE.accents.peachApricot,
    auraColor: PALETTE.accents.blushPink,
    celebrationPose: "jump",
    introLineId: "ep4_12",
    peekLineId: "ep4_13",
    countLineId: "ep4_14",
    celebrationLineId: "ep4_15",
    countWindowStartRatio: 0.2,
    countWindowEndRatio: 0.62,
  },
  {
    roundIndex: 4,
    fruit: "strawberry",
    count: 4,
    badgeWord: "4 STROBERI",
    accentColor: PALETTE.accents.mintGreen,
    auraColor: PALETTE.environment.meadowGreen,
    celebrationPose: "jump",
    introLineId: "ep4_16",
    peekLineId: "ep4_17",
    countLineId: "ep4_18",
    celebrationLineId: "ep4_19",
    countWindowStartRatio: 0.2,
    countWindowEndRatio: 0.7,
  },
];

/**
 * Estimasi durasi fallback tiap baris dialog (detik) saat manifest belum dibuat.
 * Total keseluruhan episode fallback tepat 180.0 detik (5400 frame @ 30 fps).
 */
export const EP4_FALLBACK_SECONDS: Record<Ep4LineId, number> = {
  ep4_01: 5.2,
  ep4_02: 5.4,
  ep4_03: 5.0,
  ep4_04: 5.2,
  ep4_05: 5.2,
  ep4_06: 7.2,
  ep4_07: 5.4,
  ep4_08: 5.2,
  ep4_09: 5.2,
  ep4_10: 7.2,
  ep4_11: 5.4,
  ep4_12: 5.2,
  ep4_13: 5.2,
  ep4_14: 7.2,
  ep4_15: 5.4,
  ep4_16: 5.2,
  ep4_17: 5.2,
  ep4_18: 7.2,
  ep4_19: 5.4,
  ep4_20: 6.5,
  ep4_21: 5.4,
  ep4_22: 5.4,
  ep4_23: 6.2,
  ep4_24: 5.0,
};

export type Ep4TimedLine = {
  id: Ep4LineId;
  src: string;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
};

export type Ep4TimedSfx = {
  key: string;
  src: string;
  startFrame: number;
  durationInFrames: number;
};

export type FruitCountRoundTimeline = Ep4RoundConfig & {
  startFrame: number;
  endFrame: number;
  fruitAppearFrames: readonly number[];
  introLine: Ep4TimedLine;
  peekLine: Ep4TimedLine;
  guessStart: number;
  guessEnd: number;
  countLine: Ep4TimedLine;
  /** Frame saat tiap buah ke-i mulai meluncur masuk keranjang & CountNumberPop muncul */
  countTriggerFrames: readonly number[];
  fruitDropDurationFrames: number;
  badgeRevealFrame: number;
  hudLitFrame: number;
  celebrationLine: Ep4TimedLine;
};

export type Ep4Timeline = {
  fps: number;
  usedManifest: boolean;
  totalDurationInFrames: number;
  bgmCrossfadeFrames: number;
  intro: {
    startFrame: number;
    endFrame: number;
    stomachGrowlStart: number;
    stomachGrowlEnd: number;
    line1: Ep4TimedLine;
    line2: Ep4TimedLine;
    line3: Ep4TimedLine;
  };
  rounds: readonly [
    FruitCountRoundTimeline,
    FruitCountRoundTimeline,
    FruitCountRoundTimeline,
    FruitCountRoundTimeline,
  ];
  review: {
    startFrame: number;
    endFrame: number;
    recapLine: Ep4TimedLine;
    quizPromptLine: Ep4TimedLine;
    guessStart: number;
    guessEnd: number;
    answerRevealFrame: number;
    answerCountTriggers: readonly [number, number];
    answerLine: Ep4TimedLine;
  };
  outro: {
    startFrame: number;
    endFrame: number;
    thanksLine: Ep4TimedLine;
    byeLine: Ep4TimedLine;
  };
  allLines: readonly Ep4TimedLine[];
  speechWindows: readonly SpeechWindow[];
  allCountNodTriggers: readonly number[];
  sfxEvents: readonly Ep4TimedSfx[];
};

const secToFrames = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);

/**
 * Membangun timeline 7 segmen Episode 4 secara dinamis.
 * Membaca durasi aktual dari `public/audio/tts/ep4/audio-manifest.json` bila tersedia,
 * atau memakai fallback tepat 180 detik (5400 frame @ 30 fps).
 */
export function buildEp4Timeline(
  manifest?: AudioManifest | null,
  fps: number = VIDEO_CONFIG.fps,
): Ep4Timeline {
  const manifestMap = new Map(
    (manifest?.items ?? []).map((item) => [item.id, item]),
  );

  const getLineSpec = (
    id: Ep4LineId,
  ): { src: string; durationInFrames: number } => {
    const found = manifestMap.get(id);
    if (found && found.durationInFrames > 0) {
      return {
        src: found.publicPath,
        durationInFrames: found.durationInFrames,
      };
    }
    return {
      src: `${EP4_AUDIO.ttsDir}/${id}.wav`,
      durationInFrames: secToFrames(EP4_FALLBACK_SECONDS[id], fps),
    };
  };

  let cursor = 0;
  const allLines: Ep4TimedLine[] = [];
  const sfxEvents: Ep4TimedSfx[] = [];
  const allCountNodTriggers: number[] = [];

  const placeLine = (id: Ep4LineId): Ep4TimedLine => {
    const spec = getLineSpec(id);
    const line: Ep4TimedLine = {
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
  // SEGMEN 1: INTRO (19.0 detik fallback, dengan sfx_stomach_growl + SoundWaveCue)
  // =========================================================================
  const introStart = cursor;
  cursor += secToFrames(1.0, fps);
  const introLine1 = placeLine("ep4_01");

  const stomachGrowlStart = cursor;
  addSfx(
    "intro_stomach_growl",
    EP4_AUDIO.sfx.stomachGrowl,
    stomachGrowlStart,
    1.6,
  );
  cursor += secToFrames(0.8, fps);
  const introLine2 = placeLine("ep4_02");
  // SoundWaveCue tetap terlihat lembut hingga tengah ep4_02 ("Wah, perut Bobo bunyi kruyuk!")
  const stomachGrowlEnd =
    introLine2.startFrame + Math.round(introLine2.durationInFrames * 0.58);
  cursor += secToFrames(0.6, fps);

  const introLine3 = placeLine("ep4_03");
  cursor += secToFrames(1.0, fps);
  const introEnd = cursor;

  // =========================================================================
  // SEGMEN 2–5: 4 PUTARAN BERHITUNG BUAH 1–4 (DATA-DRIVEN)
  // =========================================================================
  const fruitDropDurationFrames = secToFrames(0.95, fps); // ~29 frame lengkungan lembut

  const builtRounds = EP4_ROUNDS_CONFIG.map((cfg): FruitCountRoundTimeline => {
    const startFrame = cursor;

    // 1. Buah muncul satu per satu dengan jeda singkat + sfx_pop lembut
    const fruitAppearFrames: number[] = [];
    const appearStagger = Math.round(fps * 0.24); // ~7 frame antar buah
    for (let i = 0; i < cfg.count; i++) {
      const fAppear = startFrame + i * appearStagger;
      fruitAppearFrames.push(fAppear);
      addSfx(`r${cfg.roundIndex}_fruit_pop_${i + 1}`, EP4_AUDIO.sfx.pop, fAppear, 0.7);
    }
    cursor += secToFrames(1.0, fps);

    const introLine = placeLine(cfg.introLineId);

    // 2. Bobo peek (curious + sfx_bobo_hmm)
    const peekLine = placeLine(cfg.peekLineId);
    addSfx(
      `r${cfg.roundIndex}_bobo_hmm`,
      EP4_AUDIO.sfx.boboHmm,
      peekLine.startFrame + Math.round(peekLine.durationInFrames * 0.35),
      1.2,
    );

    // 3. Jeda interaktif minimal 3 detik (3.5 dtk = 105 frame) + GentleWiggle berurutan pada buah
    const guessStart = cursor;
    cursor += secToFrames(3.5, fps);
    const guessEnd = cursor;

    // 4. Fase berhitung & reveal: buah meluncur satu per satu ke PicnicBasket
    const countLine = placeLine(cfg.countLineId);
    const windowStart =
      countLine.startFrame +
      Math.round(countLine.durationInFrames * cfg.countWindowStartRatio);
    const windowEnd =
      countLine.startFrame +
      Math.round(countLine.durationInFrames * cfg.countWindowEndRatio);

    const countTriggerFrames: number[] = [];
    if (cfg.count === 1) {
      countTriggerFrames.push(windowStart);
    } else {
      const span = Math.max(cfg.count * 18, windowEnd - windowStart);
      const step = Math.round(span / cfg.count);
      for (let i = 0; i < cfg.count; i++) {
        countTriggerFrames.push(windowStart + i * step);
      }
    }

    countTriggerFrames.forEach((triggerFrame, idx) => {
      addSfx(
        `r${cfg.roundIndex}_count_pop_${idx + 1}`,
        EP4_AUDIO.sfx.pop,
        triggerFrame,
        0.7,
      );
      allCountNodTriggers.push(triggerFrame);
    });

    const lastDropFrame = countTriggerFrames[countTriggerFrames.length - 1];
    const badgeRevealFrame = lastDropFrame + Math.round(fruitDropDurationFrames * 0.85);
    addSfx(
      `r${cfg.roundIndex}_sparkle_correct`,
      EP4_AUDIO.sfx.sparkleCorrect,
      badgeRevealFrame,
      1.8,
    );

    // 5. Selebrasi Bobo & angka menyala di PicnicProgressHud
    const hudLitFrame = cursor;
    addSfx(
      `r${cfg.roundIndex}_celebrate_boing`,
      EP4_AUDIO.sfx.boboBoing,
      hudLitFrame + secToFrames(0.15, fps),
      1.2,
    );
    const celebrationLine = placeLine(cfg.celebrationLineId);

    cursor += secToFrames(2.75, fps);
    const endFrame = cursor;

    return {
      ...cfg,
      startFrame,
      endFrame,
      fruitAppearFrames,
      introLine,
      peekLine,
      guessStart,
      guessEnd,
      countLine,
      countTriggerFrames,
      fruitDropDurationFrames,
      badgeRevealFrame,
      hudLitFrame,
      celebrationLine,
    };
  });

  const rounds: Ep4Timeline["rounds"] = [
    builtRounds[0],
    builtRounds[1],
    builtRounds[2],
    builtRounds[3],
  ];

  // =========================================================================
  // SEGMEN 6: TINJAUAN CEPAT & TEBAKAN TERAKHIR (2 PISANG vs 4 STROBERI)
  // =========================================================================
  const reviewStart = cursor;
  const recapLine = placeLine("ep4_20");
  cursor += secToFrames(0.7, fps);

  const quizPromptLine = placeLine("ep4_21");
  const reviewGuessStart = cursor;
  addSfx(
    "review_bobo_hmm",
    EP4_AUDIO.sfx.boboHmm,
    reviewGuessStart + secToFrames(0.4, fps),
    1.2,
  );
  // Jeda interaktif 4.0 detik (120 frame >= 90 frame)
  cursor += secToFrames(4.0, fps);
  const reviewGuessEnd = cursor;

  const answerRevealFrame = cursor;
  addSfx(
    "review_sparkle_correct",
    EP4_AUDIO.sfx.sparkleCorrect,
    answerRevealFrame,
    1.8,
  );
  const answerLine = placeLine("ep4_22");
  // Hitungan "Satu... dua!" di dalam ep4_22
  const quizCount1 =
    answerLine.startFrame + Math.round(answerLine.durationInFrames * 0.36);
  const quizCount2 =
    answerLine.startFrame + Math.round(answerLine.durationInFrames * 0.56);
  addSfx("review_count_pop_1", EP4_AUDIO.sfx.pop, quizCount1, 0.7);
  addSfx("review_count_pop_2", EP4_AUDIO.sfx.pop, quizCount2, 0.7);
  addSfx(
    "review_bobo_boing",
    EP4_AUDIO.sfx.boboBoing,
    answerLine.startFrame + Math.round(answerLine.durationInFrames * 0.74),
    1.2,
  );
  allCountNodTriggers.push(quizCount1, quizCount2);

  cursor += secToFrames(2.0, fps);
  const reviewEnd = cursor;

  // =========================================================================
  // SEGMEN 7: OUTRO (CROSSFADE BGM 2 DETIK KE BGM CALM OUTRO)
  // =========================================================================
  const outroStart = cursor;
  cursor += secToFrames(1.0, fps);
  const thanksLine = placeLine("ep4_23");
  cursor += secToFrames(0.8, fps);
  const byeLine = placeLine("ep4_24");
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
      stomachGrowlStart,
      stomachGrowlEnd,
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
      answerCountTriggers: [quizCount1, quizCount2],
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
    allCountNodTriggers,
    sfxEvents,
  };
}
