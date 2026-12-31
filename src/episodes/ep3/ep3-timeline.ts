import type { ToyBoxSize } from "../../assets/objects";
import type { SpeechWindow } from "../../components/animations/SpeakingMouth";
import type { AudioManifest } from "../../design/audioConfig";
import { VIDEO_CONFIG } from "../../design/palette";

export type Ep3LineId =
  | "ep3_01"
  | "ep3_02"
  | "ep3_03"
  | "ep3_04"
  | "ep3_05"
  | "ep3_06"
  | "ep3_07"
  | "ep3_08"
  | "ep3_09"
  | "ep3_10"
  | "ep3_11"
  | "ep3_12"
  | "ep3_13"
  | "ep3_14"
  | "ep3_15"
  | "ep3_16"
  | "ep3_17"
  | "ep3_18"
  | "ep3_19"
  | "ep3_20"
  | "ep3_21"
  | "ep3_22"
  | "ep3_23"
  | "ep3_24";

export type Ep3ToyId = "plushElephant" | "toyCar" | "beachBall" | "rubberDuck";
export type Ep3WrongMotion = "rejectBounce" | "tooWidePeek";

export const EP3_AUDIO = {
  manifestPublicPath: "audio/tts/ep3/audio-manifest.json",
  ttsDir: "audio/tts/ep3",
  bgm: {
    playfulSoft: "audio/bgm/bgm_playful_soft.mp3",
    calmOutro: "audio/bgm/bgm_calm_outro.mp3",
  },
  sfx: {
    pop: "audio/sfx/sfx_pop.mp3",
    bonkSoft: "audio/sfx/sfx_bonk_soft.mp3",
    boboHmm: "audio/sfx/sfx_bobo_hmm.mp3",
    boboBoing: "audio/sfx/sfx_bobo_boing.mp3",
    sparkleCorrect: "audio/sfx/sfx_sparkle_correct.mp3",
  },
} as const;

export type Ep3RoundConfig = {
  roundIndex: 1 | 2 | 3 | 4;
  toy: Ep3ToyId;
  targetBox: ToyBoxSize;
  wrongBox: ToyBoxSize;
  wrongMotion: Ep3WrongMotion;
  wrongSfx: readonly string[];
  badgeWord: "BESAR" | "KECIL";
  celebrationPose: "clap" | "jump";
  introLineId: Ep3LineId;
  wrongActionLineId: Ep3LineId;
  revealLineId: Ep3LineId;
  celebrationLineId: Ep3LineId;
};

/**
 * Konfigurasi data-driven 4 putaran sortir mainan Besar & Kecil (Episode 3).
 */
export const EP3_ROUNDS_CONFIG: readonly [
  Ep3RoundConfig,
  Ep3RoundConfig,
  Ep3RoundConfig,
  Ep3RoundConfig,
] = [
  {
    roundIndex: 1,
    toy: "plushElephant",
    targetBox: "large",
    wrongBox: "small",
    wrongMotion: "rejectBounce",
    wrongSfx: [EP3_AUDIO.sfx.bonkSoft, EP3_AUDIO.sfx.boboHmm],
    badgeWord: "BESAR",
    celebrationPose: "clap",
    introLineId: "ep3_04",
    wrongActionLineId: "ep3_05",
    revealLineId: "ep3_06",
    celebrationLineId: "ep3_07",
  },
  {
    roundIndex: 2,
    toy: "toyCar",
    targetBox: "small",
    wrongBox: "large",
    wrongMotion: "tooWidePeek",
    wrongSfx: [EP3_AUDIO.sfx.boboHmm],
    badgeWord: "KECIL",
    celebrationPose: "clap",
    introLineId: "ep3_08",
    wrongActionLineId: "ep3_09",
    revealLineId: "ep3_10",
    celebrationLineId: "ep3_11",
  },
  {
    roundIndex: 3,
    toy: "beachBall",
    targetBox: "large",
    wrongBox: "small",
    wrongMotion: "rejectBounce",
    wrongSfx: [EP3_AUDIO.sfx.bonkSoft, EP3_AUDIO.sfx.boboBoing],
    badgeWord: "BESAR",
    celebrationPose: "jump",
    introLineId: "ep3_12",
    wrongActionLineId: "ep3_13",
    revealLineId: "ep3_14",
    celebrationLineId: "ep3_15",
  },
  {
    roundIndex: 4,
    toy: "rubberDuck",
    targetBox: "small",
    wrongBox: "large",
    wrongMotion: "tooWidePeek",
    wrongSfx: [EP3_AUDIO.sfx.boboHmm],
    badgeWord: "KECIL",
    celebrationPose: "jump",
    introLineId: "ep3_16",
    wrongActionLineId: "ep3_17",
    revealLineId: "ep3_18",
    celebrationLineId: "ep3_19",
  },
];

/**
 * Estimasi durasi fallback tiap baris dialog (detik) saat manifest belum dibuat.
 * Total keseluruhan episode fallback tepat 180.0 detik (5400 frame @ 30 fps).
 */
export const EP3_FALLBACK_SECONDS: Record<Ep3LineId, number> = {
  ep3_01: 5.4,
  ep3_02: 5.5,
  ep3_03: 5.0,
  ep3_04: 5.2,
  ep3_05: 6.4,
  ep3_06: 5.8,
  ep3_07: 5.2,
  ep3_08: 5.2,
  ep3_09: 6.4,
  ep3_10: 5.8,
  ep3_11: 5.2,
  ep3_12: 5.2,
  ep3_13: 6.4,
  ep3_14: 5.8,
  ep3_15: 5.2,
  ep3_16: 5.2,
  ep3_17: 6.4,
  ep3_18: 5.8,
  ep3_19: 5.2,
  ep3_20: 6.5,
  ep3_21: 5.4,
  ep3_22: 5.4,
  ep3_23: 6.2,
  ep3_24: 5.0,
};

export type Ep3TimedLine = {
  id: Ep3LineId;
  src: string;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
};

export type Ep3TimedSfx = {
  key: string;
  src: string;
  startFrame: number;
  durationInFrames: number;
};

export type ToySortRoundTimeline = Ep3RoundConfig & {
  startFrame: number;
  endFrame: number;
  toyAppearFrame: number;
  introLine: Ep3TimedLine;
  wrongActionLine: Ep3TimedLine;
  wrongMotionStart: number;
  wrongMotionEnd: number;
  guessStart: number;
  guessEnd: number;
  sortStartFrame: number;
  sortEndFrame: number;
  revealLine: Ep3TimedLine;
  starLitFrame: number;
  celebrationLine: Ep3TimedLine;
};

export type Ep3Timeline = {
  fps: number;
  usedManifest: boolean;
  totalDurationInFrames: number;
  bgmCrossfadeFrames: number;
  intro: {
    startFrame: number;
    endFrame: number;
    boxesAppearFrame: number;
    line1: Ep3TimedLine;
    line2: Ep3TimedLine;
    line3: Ep3TimedLine;
  };
  rounds: readonly [
    ToySortRoundTimeline,
    ToySortRoundTimeline,
    ToySortRoundTimeline,
    ToySortRoundTimeline,
  ];
  review: {
    startFrame: number;
    endFrame: number;
    recapLine: Ep3TimedLine;
    quizPromptLine: Ep3TimedLine;
    guessStart: number;
    guessEnd: number;
    answerRevealFrame: number;
    answerLine: Ep3TimedLine;
  };
  outro: {
    startFrame: number;
    endFrame: number;
    thanksLine: Ep3TimedLine;
    byeLine: Ep3TimedLine;
  };
  allLines: readonly Ep3TimedLine[];
  speechWindows: readonly SpeechWindow[];
  sfxEvents: readonly Ep3TimedSfx[];
};

const secToFrames = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);

/**
 * Membangun timeline 7 segmen Episode 3 secara dinamis.
 * Membaca durasi aktual dari `public/audio/tts/ep3/audio-manifest.json` bila tersedia,
 * atau memakai fallback 180 detik (5400 frame @ 30 fps).
 */
export function buildEp3Timeline(
  manifest?: AudioManifest | null,
  fps: number = VIDEO_CONFIG.fps,
): Ep3Timeline {
  const manifestMap = new Map(
    (manifest?.items ?? []).map((item) => [item.id, item]),
  );

  const getLineSpec = (
    id: Ep3LineId,
  ): { src: string; durationInFrames: number } => {
    const found = manifestMap.get(id);
    if (found && found.durationInFrames > 0) {
      return {
        src: found.publicPath,
        durationInFrames: found.durationInFrames,
      };
    }
    return {
      src: `${EP3_AUDIO.ttsDir}/${id}.wav`,
      durationInFrames: secToFrames(EP3_FALLBACK_SECONDS[id], fps),
    };
  };

  let cursor = 0;
  const allLines: Ep3TimedLine[] = [];
  const sfxEvents: Ep3TimedSfx[] = [];

  const placeLine = (id: Ep3LineId): Ep3TimedLine => {
    const spec = getLineSpec(id);
    const line: Ep3TimedLine = {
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
  // SEGMEN 1: INTRO (19.0 detik fallback)
  // =========================================================================
  const introStart = cursor;
  cursor += secToFrames(1.0, fps);
  const introLine1 = placeLine("ep3_01");
  cursor += secToFrames(0.5, fps);

  const boxesAppearFrame = cursor;
  addSfx("intro_boxes_pop", EP3_AUDIO.sfx.pop, boxesAppearFrame, 1.0);
  const introLine2 = placeLine("ep3_02");
  cursor += secToFrames(0.6, fps);

  const introLine3 = placeLine("ep3_03");
  cursor += secToFrames(1.0, fps);
  const introEnd = cursor;

  // =========================================================================
  // SEGMEN 2–5: 4 PUTARAN SORTIR MAINAN (DATA-DRIVEN)
  // =========================================================================
  const builtRounds = EP3_ROUNDS_CONFIG.map((cfg): ToySortRoundTimeline => {
    const startFrame = cursor;

    // 1. Mainan muncul lembut di tengah layar (sfx_pop)
    const toyAppearFrame = cursor;
    addSfx(`r${cfg.roundIndex}_toy_pop`, EP3_AUDIO.sfx.pop, toyAppearFrame, 1.0);
    cursor += secToFrames(0.9, fps);

    const introLine = placeLine(cfg.introLineId);

    // 2. Aksi salah lucu oleh Bobo (rejectBounce atau tooWidePeek + wrongSfx)
    const wrongActionLine = placeLine(cfg.wrongActionLineId);
    const wrongMotionStart = wrongActionLine.startFrame + secToFrames(0.2, fps);
    const wrongMotionDuration = Math.min(
      secToFrames(4.2, fps),
      Math.max(
        secToFrames(2.8, fps),
        Math.round(wrongActionLine.durationInFrames * 0.72),
      ),
    );
    const wrongMotionEnd = wrongMotionStart + wrongMotionDuration;

    // Putar wrongSfx tepat di momen benturan (~38% gerak) atau intip bingung
    const sfxHitFrame =
      wrongMotionStart + Math.round(wrongMotionDuration * 0.38);
    cfg.wrongSfx.forEach((src, sfxIdx) => {
      addSfx(
        `r${cfg.roundIndex}_wrong_sfx_${sfxIdx}`,
        src,
        sfxHitFrame + sfxIdx * secToFrames(0.55, fps),
        1.2,
      );
    });

    // 3. Jeda interaktif minimal 3 detik (3.5 dtk = 105 frame) + GentleWiggle kotak target
    const guessStart = cursor;
    cursor += secToFrames(3.5, fps);
    const guessEnd = cursor;

    // 4. Reveal: mainan melengkung masuk ke kotak benar (sortArcIntoBox) + WordBadge + pop + sparkle
    const sortStartFrame = cursor;
    const sortDurationFrames = secToFrames(1.25, fps);
    const sortEndFrame = sortStartFrame + sortDurationFrames;
    addSfx(`r${cfg.roundIndex}_sort_pop`, EP3_AUDIO.sfx.pop, sortStartFrame, 1.0);
    addSfx(
      `r${cfg.roundIndex}_sort_sparkle`,
      EP3_AUDIO.sfx.sparkleCorrect,
      sortStartFrame + secToFrames(0.45, fps),
      1.8,
    );
    cursor += secToFrames(1.0, fps);
    const revealLine = placeLine(cfg.revealLineId);

    // 5. Selebrasi Bobo & bintang bertambah di TidyProgressHud
    const starLitFrame = cursor;
    addSfx(
      `r${cfg.roundIndex}_celebrate_boing`,
      EP3_AUDIO.sfx.boboBoing,
      starLitFrame + secToFrames(0.15, fps),
      1.2,
    );
    const celebrationLine = placeLine(cfg.celebrationLineId);

    cursor += secToFrames(2.25, fps);
    const endFrame = cursor;

    return {
      ...cfg,
      startFrame,
      endFrame,
      toyAppearFrame,
      introLine,
      wrongActionLine,
      wrongMotionStart,
      wrongMotionEnd,
      guessStart,
      guessEnd,
      sortStartFrame,
      sortEndFrame,
      revealLine,
      starLitFrame,
      celebrationLine,
    };
  });

  const rounds: Ep3Timeline["rounds"] = [
    builtRounds[0],
    builtRounds[1],
    builtRounds[2],
    builtRounds[3],
  ];

  // =========================================================================
  // SEGMEN 6: TINJAUAN CEPAT & TEBAKAN TERAKHIR (GAJAH vs BEBEK -> GAJAH)
  // =========================================================================
  const reviewStart = cursor;
  const recapLine = placeLine("ep3_20");
  cursor += secToFrames(0.7, fps);

  const quizPromptLine = placeLine("ep3_21");
  const reviewGuessStart = cursor;
  addSfx(
    "review_bobo_hmm",
    EP3_AUDIO.sfx.boboHmm,
    reviewGuessStart + secToFrames(0.4, fps),
    1.2,
  );
  // Jeda interaktif 4.0 detik (120 frame >= 90 frame)
  cursor += secToFrames(4.0, fps);
  const reviewGuessEnd = cursor;

  const answerRevealFrame = cursor;
  addSfx(
    "review_sparkle_correct",
    EP3_AUDIO.sfx.sparkleCorrect,
    answerRevealFrame,
    1.8,
  );
  addSfx(
    "review_bobo_boing",
    EP3_AUDIO.sfx.boboBoing,
    answerRevealFrame + secToFrames(0.3, fps),
    1.2,
  );
  const answerLine = placeLine("ep3_22");
  cursor += secToFrames(2.0, fps);
  const reviewEnd = cursor;

  // =========================================================================
  // SEGMEN 7: OUTRO (CROSSFADE BGM 2 DETIK KE BGM CALM OUTRO)
  // =========================================================================
  const outroStart = cursor;
  cursor += secToFrames(1.0, fps);
  const thanksLine = placeLine("ep3_23");
  cursor += secToFrames(0.8, fps);
  const byeLine = placeLine("ep3_24");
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
      boxesAppearFrame,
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
