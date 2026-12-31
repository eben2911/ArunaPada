import { BREATH_FULL_CYCLE_FRAMES } from "../../components/animations/EmotionMotion";
import type { SpeechWindow } from "../../components/animations/SpeakingMouth";
import type { AudioManifest } from "../../design/audioConfig";
import { VIDEO_CONFIG } from "../../design/palette";

export type Ep5LineId =
  | "ep5_01"
  | "ep5_02"
  | "ep5_03"
  | "ep5_04"
  | "ep5_05"
  | "ep5_06"
  | "ep5_07"
  | "ep5_08"
  | "ep5_09"
  | "ep5_10"
  | "ep5_11"
  | "ep5_12"
  | "ep5_13"
  | "ep5_14"
  | "ep5_15"
  | "ep5_16"
  | "ep5_17"
  | "ep5_18"
  | "ep5_19"
  | "ep5_20"
  | "ep5_21"
  | "ep5_22"
  | "ep5_23"
  | "ep5_24";

export const EP5_AUDIO = {
  manifestPublicPath: "audio/tts/ep5/audio-manifest.json",
  ttsDir: "audio/tts/ep5",
  bgm: {
    playfulSoft: "audio/bgm/bgm_playful_soft.mp3",
    calmOutro: "audio/bgm/bgm_calm_outro.mp3",
  },
  sfx: {
    pop: "audio/sfx/sfx_pop.mp3",
    balloonPopSoft: "audio/sfx/sfx_balloon_pop_soft.mp3",
    boboHmm: "audio/sfx/sfx_bobo_hmm.mp3",
    boboAww: "audio/sfx/sfx_bobo_aww.mp3",
    boboBoing: "audio/sfx/sfx_bobo_boing.mp3",
    sparkleCorrect: "audio/sfx/sfx_sparkle_correct.mp3",
    bubblesPop: "audio/sfx/sfx_bubbles_pop.mp3",
  },
} as const;

/**
 * Estimasi durasi fallback tiap baris dialog (detik) saat manifest belum dibuat.
 * Total keseluruhan episode fallback tepat 180.0 detik (5400 frame @ 30 fps).
 */
export const EP5_FALLBACK_SECONDS: Record<Ep5LineId, number> = {
  ep5_01: 4.8,
  ep5_02: 5.2,
  ep5_03: 5.0,
  ep5_04: 5.6,
  ep5_05: 4.8,
  ep5_06: 5.2,
  ep5_07: 5.4,
  ep5_08: 4.8,
  ep5_09: 6.0,
  ep5_10: 5.2,
  ep5_11: 5.4,
  ep5_12: 5.4,
  ep5_13: 4.8,
  ep5_14: 5.4,
  ep5_15: 5.4,
  ep5_16: 5.6,
  ep5_17: 6.0,
  ep5_18: 6.4,
  ep5_19: 5.6,
  ep5_20: 6.8,
  ep5_21: 5.6,
  ep5_22: 5.8,
  ep5_23: 6.8,
  ep5_24: 5.4,
};

export type Ep5TimedLine = {
  id: Ep5LineId;
  src: string;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
};

export type Ep5TimedSfx = {
  key: string;
  src: string;
  startFrame: number;
  durationInFrames: number;
};

export type Ep5Timeline = {
  fps: number;
  usedManifest: boolean;
  totalDurationInFrames: number;
  bgmCrossfadeFrames: number;
  intro: {
    startFrame: number;
    endFrame: number;
    balloonAppearFrame: number;
    line1: Ep5TimedLine;
    line2: Ep5TimedLine;
    line3: Ep5TimedLine;
  };
  happy: {
    startFrame: number;
    endFrame: number;
    observeLine: Ep5TimedLine;
    askLine: Ep5TimedLine;
    guessStart: number;
    guessEnd: number;
    revealFrame: number;
    revealLine: Ep5TimedLine;
    hudLitFrame: number;
    celebrationLine: Ep5TimedLine;
  };
  surprised: {
    startFrame: number;
    endFrame: number;
    riseLine: Ep5TimedLine;
    balloonPopFrame: number;
    popAskLine: Ep5TimedLine;
    guessStart: number;
    guessEnd: number;
    revealFrame: number;
    revealLine: Ep5TimedLine;
    hudLitFrame: number;
    comfortLine: Ep5TimedLine;
  };
  sad: {
    startFrame: number;
    endFrame: number;
    observeLine: Ep5TimedLine;
    askLine: Ep5TimedLine;
    guessStart: number;
    guessEnd: number;
    revealFrame: number;
    revealLine: Ep5TimedLine;
    hudLitFrame: number;
    empathyLine: Ep5TimedLine;
  };
  calm: {
    startFrame: number;
    endFrame: number;
    introBreatheLine: Ep5TimedLine;
    guideLine: Ep5TimedLine;
    /** Latihan napas 2 siklus penuh = 300 frame (2 x 150 frame = 10 detik) */
    breathingStart: number;
    breathingEnd: number;
    calmRevealFrame: number;
    bubblesStartFrame: number;
    revealLine: Ep5TimedLine;
    hudLitFrame: number;
    joyLine: Ep5TimedLine;
  };
  review: {
    startFrame: number;
    endFrame: number;
    recapLine: Ep5TimedLine;
    quizPromptLine: Ep5TimedLine;
    guessStart: number;
    guessEnd: number;
    answerRevealFrame: number;
    answerLine: Ep5TimedLine;
  };
  outro: {
    startFrame: number;
    endFrame: number;
    thanksLine: Ep5TimedLine;
    byeLine: Ep5TimedLine;
  };
  allLines: readonly Ep5TimedLine[];
  speechWindows: readonly SpeechWindow[];
  sfxEvents: readonly Ep5TimedSfx[];
};

const secToFrames = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);

/**
 * Membangun seluruh timeline 7 segmen Episode 5 secara dinamis.
 * Otomatis membaca `public/audio/tts/ep5/audio-manifest.json` jika tersedia,
 * atau memakai fallback tepat 180 detik (5400 frame @ 30 fps).
 */
export function buildEp5Timeline(
  manifest?: AudioManifest | null,
  fps: number = VIDEO_CONFIG.fps,
): Ep5Timeline {
  const manifestMap = new Map(
    (manifest?.items ?? []).map((item) => [item.id, item]),
  );

  const getLineSpec = (
    id: Ep5LineId,
  ): { src: string; durationInFrames: number } => {
    const found = manifestMap.get(id);
    if (found && found.durationInFrames > 0) {
      return {
        src: found.publicPath,
        durationInFrames: found.durationInFrames,
      };
    }
    return {
      src: `${EP5_AUDIO.ttsDir}/${id}.wav`,
      durationInFrames: secToFrames(EP5_FALLBACK_SECONDS[id], fps),
    };
  };

  let cursor = 0;
  const allLines: Ep5TimedLine[] = [];
  const sfxEvents: Ep5TimedSfx[] = [];

  const placeLine = (id: Ep5LineId): Ep5TimedLine => {
    const spec = getLineSpec(id);
    const line: Ep5TimedLine = {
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
  // SEGMEN 1: INTRO (17.5 detik fallback)
  // =========================================================================
  const introStart = cursor;
  cursor += secToFrames(0.8, fps);
  const introLine1 = placeLine("ep5_01");
  cursor += secToFrames(0.4, fps);

  const balloonAppearFrame = cursor;
  addSfx("intro_balloon_pop", EP5_AUDIO.sfx.pop, balloonAppearFrame, 0.8);
  const introLine2 = placeLine("ep5_02");
  cursor += secToFrames(0.5, fps);

  const introLine3 = placeLine("ep5_03");
  cursor += secToFrames(0.8, fps);
  const introEnd = cursor;

  // =========================================================================
  // SEGMEN 2: EMOSI 1 — SENANG (26.5 detik fallback)
  // =========================================================================
  const happyStart = cursor;
  const happyObserveLine = placeLine("ep5_04");
  const happyAskLine = placeLine("ep5_05");
  addSfx(
    "happy_bobo_hmm",
    EP5_AUDIO.sfx.boboHmm,
    happyAskLine.endFrame - secToFrames(0.4, fps),
    1.2,
  );

  // Jeda interaktif 3.5 detik (105 frame >= 90 frame)
  const happyGuessStart = cursor;
  cursor += secToFrames(3.5, fps);
  const happyGuessEnd = cursor;

  const happyRevealFrame = cursor;
  addSfx("happy_sparkle", EP5_AUDIO.sfx.sparkleCorrect, happyRevealFrame, 1.8);
  const happyRevealLine = placeLine("ep5_06");

  const happyHudLitFrame = cursor;
  addSfx(
    "happy_celebrate_boing",
    EP5_AUDIO.sfx.boboBoing,
    happyHudLitFrame + secToFrames(0.2, fps),
    1.2,
  );
  const happyCelebrationLine = placeLine("ep5_07");
  cursor += secToFrames(2.0, fps);
  const happyEnd = cursor;

  // =========================================================================
  // SEGMEN 3: EMOSI 2 — KAGET + BALON MELETUS (27.5 detik fallback)
  // =========================================================================
  const surprisedStart = cursor;
  const surprisedRiseLine = placeLine("ep5_08");

  // Balon meletus lembut tepat di awal ep5_09 ("Pop! Oh, balonnya meletus!")
  const balloonPopFrame = cursor;
  addSfx(
    "balloon_pop_soft",
    EP5_AUDIO.sfx.balloonPopSoft,
    balloonPopFrame,
    1.0,
  );
  const surprisedPopAskLine = placeLine("ep5_09");

  // Jeda interaktif 3.5 detik (105 frame >= 90 frame)
  const surprisedGuessStart = cursor;
  addSfx(
    "surprised_bobo_hmm",
    EP5_AUDIO.sfx.boboHmm,
    surprisedGuessStart + secToFrames(0.3, fps),
    1.2,
  );
  cursor += secToFrames(3.5, fps);
  const surprisedGuessEnd = cursor;

  const surprisedRevealFrame = cursor;
  addSfx(
    "surprised_sparkle",
    EP5_AUDIO.sfx.sparkleCorrect,
    surprisedRevealFrame,
    1.8,
  );
  const surprisedRevealLine = placeLine("ep5_10");

  const surprisedHudLitFrame = cursor;
  const surprisedComfortLine = placeLine("ep5_11");
  cursor += secToFrames(2.6, fps);
  const surprisedEnd = cursor;

  // =========================================================================
  // SEGMEN 4: EMOSI 3 — SEDIH (27.5 detik fallback)
  // =========================================================================
  const sadStart = cursor;
  addSfx("sad_bobo_aww", EP5_AUDIO.sfx.boboAww, sadStart + secToFrames(0.2, fps), 1.4);
  const sadObserveLine = placeLine("ep5_12");
  const sadAskLine = placeLine("ep5_13");

  // Jeda interaktif 3.5 detik (105 frame >= 90 frame)
  const sadGuessStart = cursor;
  addSfx(
    "sad_bobo_hmm",
    EP5_AUDIO.sfx.boboHmm,
    sadGuessStart + secToFrames(0.3, fps),
    1.2,
  );
  cursor += secToFrames(3.5, fps);
  const sadGuessEnd = cursor;

  const sadRevealFrame = cursor;
  addSfx("sad_sparkle", EP5_AUDIO.sfx.sparkleCorrect, sadRevealFrame, 1.8);
  const sadRevealLine = placeLine("ep5_14");

  const sadHudLitFrame = cursor;
  const sadEmpathyLine = placeLine("ep5_15");
  cursor += secToFrames(3.0, fps);
  const sadEnd = cursor;

  // =========================================================================
  // SEGMEN 5: EMOSI 4 — TENANG + LATIHAN NAPAS 2 SIKLUS PENUH + GELEMBUNG SABUN
  // =========================================================================
  const calmStart = cursor;
  const calmIntroBreatheLine = placeLine("ep5_16");
  cursor += secToFrames(0.6, fps);

  const calmGuideLine = placeLine("ep5_17");

  // 2 siklus penuh BreathingGuideCircle: 2 x 150 frame = 300 frame (10.0 detik @ 30 fps)
  const breathingStart = cursor;
  const twoBreathCycles = Math.round(
    (BREATH_FULL_CYCLE_FRAMES * 2 * fps) / 30,
  );
  cursor += twoBreathCycles;
  const breathingEnd = cursor;

  cursor += secToFrames(0.8, fps);
  const calmRevealFrame = cursor;
  const bubblesStartFrame = calmRevealFrame;
  addSfx("calm_sparkle", EP5_AUDIO.sfx.sparkleCorrect, calmRevealFrame, 1.8);
  addSfx(
    "calm_bubbles_pop_1",
    EP5_AUDIO.sfx.bubblesPop,
    bubblesStartFrame + secToFrames(1.4, fps),
    2.0,
  );
  const calmRevealLine = placeLine("ep5_18");

  const calmHudLitFrame = cursor;
  addSfx(
    "calm_bobo_boing",
    EP5_AUDIO.sfx.boboBoing,
    calmHudLitFrame + secToFrames(0.2, fps),
    1.2,
  );
  addSfx(
    "calm_bubbles_pop_2",
    EP5_AUDIO.sfx.bubblesPop,
    calmHudLitFrame + secToFrames(1.8, fps),
    2.0,
  );
  const calmJoyLine = placeLine("ep5_19");
  cursor += secToFrames(3.0, fps);
  const calmEnd = cursor;

  // =========================================================================
  // SEGMEN 6: TINJAUAN CEPAT & TEBAKAN TERAKHIR (4 EMOTION CARD -> SENANG)
  // =========================================================================
  const reviewStart = cursor;
  const recapLine = placeLine("ep5_20");
  cursor += secToFrames(0.7, fps);

  const quizPromptLine = placeLine("ep5_21");
  const reviewGuessStart = cursor;
  addSfx(
    "review_bobo_hmm",
    EP5_AUDIO.sfx.boboHmm,
    reviewGuessStart + secToFrames(0.4, fps),
    1.2,
  );
  // Jeda interaktif 4.0 detik (120 frame >= 90 frame)
  cursor += secToFrames(4.0, fps);
  const reviewGuessEnd = cursor;

  const answerRevealFrame = cursor;
  addSfx(
    "review_sparkle_correct",
    EP5_AUDIO.sfx.sparkleCorrect,
    answerRevealFrame,
    1.8,
  );
  addSfx(
    "review_bobo_boing",
    EP5_AUDIO.sfx.boboBoing,
    answerRevealFrame + secToFrames(0.35, fps),
    1.2,
  );
  const answerLine = placeLine("ep5_22");
  cursor += secToFrames(2.6, fps);
  const reviewEnd = cursor;

  // =========================================================================
  // SEGMEN 7: OUTRO (CROSSFADE BGM 2 DETIK KE BGM CALM OUTRO)
  // =========================================================================
  const outroStart = cursor;
  cursor += secToFrames(1.0, fps);
  const thanksLine = placeLine("ep5_23");
  cursor += secToFrames(0.9, fps);
  const byeLine = placeLine("ep5_24");
  cursor += secToFrames(3.4, fps); // Penutup tenang + fade-out BGM 2 detik terakhir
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
      balloonAppearFrame,
      line1: introLine1,
      line2: introLine2,
      line3: introLine3,
    },
    happy: {
      startFrame: happyStart,
      endFrame: happyEnd,
      observeLine: happyObserveLine,
      askLine: happyAskLine,
      guessStart: happyGuessStart,
      guessEnd: happyGuessEnd,
      revealFrame: happyRevealFrame,
      revealLine: happyRevealLine,
      hudLitFrame: happyHudLitFrame,
      celebrationLine: happyCelebrationLine,
    },
    surprised: {
      startFrame: surprisedStart,
      endFrame: surprisedEnd,
      riseLine: surprisedRiseLine,
      balloonPopFrame,
      popAskLine: surprisedPopAskLine,
      guessStart: surprisedGuessStart,
      guessEnd: surprisedGuessEnd,
      revealFrame: surprisedRevealFrame,
      revealLine: surprisedRevealLine,
      hudLitFrame: surprisedHudLitFrame,
      comfortLine: surprisedComfortLine,
    },
    sad: {
      startFrame: sadStart,
      endFrame: sadEnd,
      observeLine: sadObserveLine,
      askLine: sadAskLine,
      guessStart: sadGuessStart,
      guessEnd: sadGuessEnd,
      revealFrame: sadRevealFrame,
      revealLine: sadRevealLine,
      hudLitFrame: sadHudLitFrame,
      empathyLine: sadEmpathyLine,
    },
    calm: {
      startFrame: calmStart,
      endFrame: calmEnd,
      introBreatheLine: calmIntroBreatheLine,
      guideLine: calmGuideLine,
      breathingStart,
      breathingEnd,
      calmRevealFrame,
      bubblesStartFrame,
      revealLine: calmRevealLine,
      hudLitFrame: calmHudLitFrame,
      joyLine: calmJoyLine,
    },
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
