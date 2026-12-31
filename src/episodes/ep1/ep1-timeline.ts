import type { AudioManifest } from "../../design/audioConfig";
import { VIDEO_CONFIG } from "../../design/palette";
import type { SpeechWindow } from "../../components/animations/SpeakingMouth";

export type Ep1LineId =
  | "ep1_01"
  | "ep1_02"
  | "ep1_03"
  | "ep1_04"
  | "ep1_05"
  | "ep1_06"
  | "ep1_07"
  | "ep1_08"
  | "ep1_09"
  | "ep1_10"
  | "ep1_11"
  | "ep1_12"
  | "ep1_13"
  | "ep1_14"
  | "ep1_15"
  | "ep1_16"
  | "ep1_17"
  | "ep1_18"
  | "ep1_19"
  | "ep1_20"
  | "ep1_21"
  | "ep1_22"
  | "ep1_23"
  | "ep1_24";

export type Ep1AnimalId = "cat" | "duck" | "cow" | "frog";

export const EP1_AUDIO = {
  manifestPublicPath: "audio/tts/ep1/audio-manifest.json",
  ttsDir: "audio/tts/ep1",
  bgm: {
    playfulSoft: "audio/bgm/bgm_playful_soft.mp3",
    calmOutro: "audio/bgm/bgm_calm_outro.mp3",
  },
  sfx: {
    boxShake: "audio/sfx/sfx_box_shake.mp3",
    boboHmm: "audio/sfx/sfx_bobo_hmm.mp3",
    pop: "audio/sfx/sfx_pop.mp3",
    boboBoing: "audio/sfx/sfx_bobo_boing.mp3",
    sparkleCorrect: "audio/sfx/sfx_sparkle_correct.mp3",
    cat: "audio/sfx/sfx_cat.mp3",
    duck: "audio/sfx/sfx_duck.mp3",
    cow: "audio/sfx/sfx_cow.mp3",
    frog: "audio/sfx/sfx_frog.mp3",
  },
} as const;

/**
 * Estimasi durasi fallback tiap baris dialog (dalam detik) apabila
 * `public/audio/tts/ep1/audio-manifest.json` belum dibuat.
 * Dirancang agar total episode awal tepat ~180 detik (5400 frame @ 30 fps).
 */
export const EP1_FALLBACK_SECONDS: Record<Ep1LineId, number> = {
  ep1_01: 4.8,
  ep1_02: 4.5,
  ep1_03: 5.6,
  ep1_04: 4.6,
  ep1_05: 5.2,
  ep1_06: 6.0,
  ep1_07: 5.0,
  ep1_08: 4.6,
  ep1_09: 5.2,
  ep1_10: 6.0,
  ep1_11: 5.0,
  ep1_12: 4.8,
  ep1_13: 5.2,
  ep1_14: 5.8,
  ep1_15: 5.0,
  ep1_16: 4.8,
  ep1_17: 5.0,
  ep1_18: 6.0,
  ep1_19: 5.0,
  ep1_20: 6.8,
  ep1_21: 4.6,
  ep1_22: 5.2,
  ep1_23: 6.8,
  ep1_24: 4.6,
};

export type TimedLine = {
  id: Ep1LineId;
  src: string;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
};

export type TimedSfx = {
  key: string;
  src: string;
  startFrame: number;
  durationInFrames: number;
};

export type AnimalRoundTimeline = {
  roundIndex: 1 | 2 | 3 | 4;
  animal: Ep1AnimalId;
  badgeWord: "KUCING" | "BEBEK" | "SAPI" | "KATAK";
  sfxAnimalSrc: string;
  startFrame: number;
  endFrame: number;
  shakeStart: number;
  shakeEnd: number;
  promptLine: TimedLine;
  guessStart: number;
  guessEnd: number;
  openCountdownLine: TimedLine;
  boxOpenFrame: number;
  revealStart: number;
  revealLine: TimedLine;
  celebrationLine: TimedLine;
};

export type Ep1Timeline = {
  fps: number;
  usedManifest: boolean;
  totalDurationInFrames: number;
  bgmCrossfadeFrames: number;
  intro: {
    startFrame: number;
    endFrame: number;
    boxAppearFrame: number;
    line1: TimedLine;
    line2: TimedLine;
    line3: TimedLine;
  };
  rounds: readonly [
    AnimalRoundTimeline,
    AnimalRoundTimeline,
    AnimalRoundTimeline,
    AnimalRoundTimeline,
  ];
  review: {
    startFrame: number;
    endFrame: number;
    recapLine: TimedLine;
    quizPromptLine: TimedLine;
    guessStart: number;
    guessEnd: number;
    answerRevealFrame: number;
    answerLine: TimedLine;
  };
  outro: {
    startFrame: number;
    endFrame: number;
    thanksLine: TimedLine;
    byeLine: TimedLine;
  };
  allLines: readonly TimedLine[];
  speechWindows: readonly SpeechWindow[];
  sfxEvents: readonly TimedSfx[];
};

const secToFrames = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);

/**
 * Membangun seluruh timeline Episode 1 secara deterministik.
 * - Jika `manifest` (dari `public/audio/tts/ep1/audio-manifest.json`) tersedia,
 *   setiap dialog menggunakan `durationInFrames` dan `publicPath` aktual.
 * - Jika belum tersedia, menggunakan `EP1_FALLBACK_SECONDS` (total 5400 frame / 180 dtk).
 */
export function buildEp1Timeline(
  manifest?: AudioManifest | null,
  fps: number = VIDEO_CONFIG.fps,
): Ep1Timeline {
  const manifestMap = new Map(
    (manifest?.items ?? []).map((item) => [item.id, item]),
  );

  const getLineSpec = (
    id: Ep1LineId,
  ): { src: string; durationInFrames: number } => {
    const found = manifestMap.get(id);
    if (found && found.durationInFrames > 0) {
      return {
        src: found.publicPath,
        durationInFrames: found.durationInFrames,
      };
    }
    return {
      src: `${EP1_AUDIO.ttsDir}/${id}.wav`,
      durationInFrames: secToFrames(EP1_FALLBACK_SECONDS[id], fps),
    };
  };

  let cursor = 0;
  const allLines: TimedLine[] = [];
  const sfxEvents: TimedSfx[] = [];

  const placeLine = (id: Ep1LineId): TimedLine => {
    const spec = getLineSpec(id);
    const line: TimedLine = {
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
    durationSec: number = 2.5,
  ): void => {
    sfxEvents.push({
      key,
      src,
      startFrame,
      durationInFrames: secToFrames(durationSec, fps),
    });
  };

  // =========================================================================
  // SEGMEN 1: INTRO
  // =========================================================================
  const introStart = cursor;
  cursor += secToFrames(1.0, fps); // Masuk tenang 1 detik
  const introLine1 = placeLine("ep1_01");
  cursor += secToFrames(0.6, fps);

  const boxAppearFrame = cursor;
  addSfx("intro_box_pop", EP1_AUDIO.sfx.pop, boxAppearFrame, 1.5);
  const introLine2 = placeLine("ep1_02");
  cursor += secToFrames(0.5, fps);

  const introLine3 = placeLine("ep1_03");
  cursor += secToFrames(1.0, fps);
  const introEnd = cursor;

  // =========================================================================
  // SEGMEN 2–5: 4 PUTARAN HEWAN (KUCING, BEBEK, SAPI, KATAK)
  // =========================================================================
  const buildRound = (cfg: {
    roundIndex: 1 | 2 | 3 | 4;
    animal: Ep1AnimalId;
    badgeWord: "KUCING" | "BEBEK" | "SAPI" | "KATAK";
    sfxAnimalSrc: string;
    promptId: Ep1LineId;
    openCountdownId: Ep1LineId;
    revealId: Ep1LineId;
    celebrationId: Ep1LineId;
  }): AnimalRoundTimeline => {
    const startFrame = cursor;

    // 1. Kotak bergoyang + sfx_box_shake.mp3
    const shakeStart = cursor;
    addSfx(
      `r${cfg.roundIndex}_box_shake`,
      EP1_AUDIO.sfx.boxShake,
      shakeStart,
      2.0,
    );
    cursor += secToFrames(1.8, fps);
    const shakeEnd = cursor;

    // Dialog ajakan mendengarkan
    const promptLine = placeLine(cfg.promptId);

    // 2. Fase tebak suara: SFX hewan utuh (~2.2 dtk) -> sfx_bobo_hmm -> jeda hening interaktif >= 3 dtk (90f)
    const guessStart = cursor;
    addSfx(
      `r${cfg.roundIndex}_animal_clue`,
      cfg.sfxAnimalSrc,
      guessStart + secToFrames(0.15, fps),
      2.6,
    );
    addSfx(
      `r${cfg.roundIndex}_bobo_hmm`,
      EP1_AUDIO.sfx.boboHmm,
      guessStart + secToFrames(2.45, fps),
      1.2,
    );
    // Total fase tebak 5.6 detik (168 frame) -> setelah suara hewan selesai, tersisa > 3 detik jeda interaktif
    cursor += secToFrames(5.6, fps);
    const guessEnd = cursor;

    // Dialog hitung 1..2..3 buka kotak
    const openCountdownLine = placeLine(cfg.openCountdownId);

    // 3. Fase buka kotak: GiftBox terbuka + sfx_pop + Bobo jump (sfx_bobo_boing)
    const boxOpenFrame = cursor;
    addSfx(`r${cfg.roundIndex}_open_pop`, EP1_AUDIO.sfx.pop, boxOpenFrame, 1.0);
    addSfx(
      `r${cfg.roundIndex}_bobo_boing`,
      EP1_AUDIO.sfx.boboBoing,
      boxOpenFrame + secToFrames(0.2, fps),
      1.2,
    );
    cursor += secToFrames(1.2, fps);

    // 4. Fase reveal hewan: hewan muncul + WordBadge + sfx_sparkle_correct + SFX hewan + reaksi Bobo
    const revealStart = cursor;
    addSfx(
      `r${cfg.roundIndex}_sparkle`,
      EP1_AUDIO.sfx.sparkleCorrect,
      revealStart,
      1.8,
    );
    const revealLine = placeLine(cfg.revealId);
    // Putar suara hewan utuh lagi tepat setelah Mila menyebutkan suaranya
    addSfx(
      `r${cfg.roundIndex}_animal_reveal`,
      cfg.sfxAnimalSrc,
      revealLine.endFrame + secToFrames(0.1, fps),
      2.6,
    );
    cursor += secToFrames(2.4, fps);

    // Dialog interaksi / reaksi ceria bersama Bobo
    const celebrationLine = placeLine(cfg.celebrationId);
    if (cfg.animal === "frog") {
      addSfx(
        "r4_frog_jump_boing",
        EP1_AUDIO.sfx.boboBoing,
        celebrationLine.startFrame + secToFrames(2.2, fps),
        1.5,
      );
    }
    cursor += secToFrames(1.5, fps);
    const endFrame = cursor;

    return {
      roundIndex: cfg.roundIndex,
      animal: cfg.animal,
      badgeWord: cfg.badgeWord,
      sfxAnimalSrc: cfg.sfxAnimalSrc,
      startFrame,
      endFrame,
      shakeStart,
      shakeEnd,
      promptLine,
      guessStart,
      guessEnd,
      openCountdownLine,
      boxOpenFrame,
      revealStart,
      revealLine,
      celebrationLine,
    };
  };

  const round1 = buildRound({
    roundIndex: 1,
    animal: "cat",
    badgeWord: "KUCING",
    sfxAnimalSrc: EP1_AUDIO.sfx.cat,
    promptId: "ep1_04",
    openCountdownId: "ep1_05",
    revealId: "ep1_06",
    celebrationId: "ep1_07",
  });

  const round2 = buildRound({
    roundIndex: 2,
    animal: "duck",
    badgeWord: "BEBEK",
    sfxAnimalSrc: EP1_AUDIO.sfx.duck,
    promptId: "ep1_08",
    openCountdownId: "ep1_09",
    revealId: "ep1_10",
    celebrationId: "ep1_11",
  });

  const round3 = buildRound({
    roundIndex: 3,
    animal: "cow",
    badgeWord: "SAPI",
    sfxAnimalSrc: EP1_AUDIO.sfx.cow,
    promptId: "ep1_12",
    openCountdownId: "ep1_13",
    revealId: "ep1_14",
    celebrationId: "ep1_15",
  });

  const round4 = buildRound({
    roundIndex: 4,
    animal: "frog",
    badgeWord: "KATAK",
    sfxAnimalSrc: EP1_AUDIO.sfx.frog,
    promptId: "ep1_16",
    openCountdownId: "ep1_17",
    revealId: "ep1_18",
    celebrationId: "ep1_19",
  });

  // =========================================================================
  // SEGMEN 6: TINJAUAN CEPAT & TEBAKAN TERAKHIR (JAWABAN: BEBEK)
  // =========================================================================
  const reviewStart = cursor;
  const recapLine = placeLine("ep1_20");
  cursor += secToFrames(0.7, fps);

  const quizPromptLine = placeLine("ep1_21");
  const reviewGuessStart = cursor;
  addSfx(
    "review_duck_clue",
    EP1_AUDIO.sfx.duck,
    reviewGuessStart + secToFrames(0.15, fps),
    2.6,
  );
  addSfx(
    "review_bobo_hmm",
    EP1_AUDIO.sfx.boboHmm,
    reviewGuessStart + secToFrames(2.45, fps),
    1.2,
  );
  // Jeda interaktif 5.5 detik (165 frame) -> > 3 detik jeda hening penuh setelah suara bebek
  cursor += secToFrames(5.5, fps);
  const reviewGuessEnd = cursor;

  const answerRevealFrame = cursor;
  addSfx(
    "review_sparkle_correct",
    EP1_AUDIO.sfx.sparkleCorrect,
    answerRevealFrame,
    1.8,
  );
  const answerLine = placeLine("ep1_22");
  addSfx(
    "review_duck_answer",
    EP1_AUDIO.sfx.duck,
    answerLine.endFrame + secToFrames(0.1, fps),
    2.6,
  );
  cursor += secToFrames(2.4, fps);
  const reviewEnd = cursor;

  // =========================================================================
  // SEGMEN 7: OUTRO (CROSSFADE BGM 2 DETIK KE BGM CALM OUTRO)
  // =========================================================================
  const outroStart = cursor;
  cursor += secToFrames(1.0, fps);
  const thanksLine = placeLine("ep1_23");
  cursor += secToFrames(0.6, fps);
  const byeLine = placeLine("ep1_24");
  cursor += secToFrames(2.0, fps); // Penutup tenang + fade-out BGM 2 detik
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
      boxAppearFrame,
      line1: introLine1,
      line2: introLine2,
      line3: introLine3,
    },
    rounds: [round1, round2, round3, round4],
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
