import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ParkBg } from "../../assets/backgrounds/ParkBg";
import {
  HostMila,
  type MilaExpression,
  type MilaHandPose,
} from "../../assets/characters/HostMila";
import {
  SidekickBobo,
  type BoboBodyPose,
  type BoboExpression,
} from "../../assets/characters/SidekickBobo";
import {
  Apple,
  Banana,
  PicnicBasket,
  Strawberry,
  Watermelon,
} from "../../assets/objects";
import {
  CountNumberPop,
  GentleWiggle,
  PicnicProgressHud,
  SafeAudio,
  SoundWaveCue,
  WordBadge,
  calculateCountingNodOffset,
  calculateFruitDropToBasket,
  calculateHungryTummyWiggle,
  getFruitDisplaySlots,
  getSpeakingMouthState,
  useAutoBlink,
  type Point2D,
} from "../../components/animations";
import {
  AUDIO_FADE_FRAMES,
  AUDIO_VOLUME,
  type AudioManifest,
} from "../../design/audioConfig";
import { PALETTE, SAFE_AREA, STROKE, TYPOGRAPHY } from "../../design/palette";
import {
  EP4_AUDIO,
  buildEp4Timeline,
  type Ep4FruitId,
  type Ep4Timeline,
  type FruitCountRoundTimeline,
} from "./ep4-timeline";

export type Episode4Props = {
  manifest?: AudioManifest | null;
  enableMissingAudioFallback?: boolean;
};

const FRUIT_VISUAL_SPEC: Record<
  Ep4FruitId,
  {
    label: string;
    width: number;
    height: number;
    render: (scale?: number) => React.ReactNode;
  }
> = {
  watermelon: {
    label: "Semangka",
    width: 244,
    height: 194,
    render: (s = 1) => (
      <Watermelon width={Math.round(244 * s)} height={Math.round(194 * s)} />
    ),
  },
  banana: {
    label: "Pisang",
    width: 194,
    height: 162,
    render: (s = 1) => (
      <Banana width={Math.round(194 * s)} height={Math.round(162 * s)} />
    ),
  },
  apple: {
    label: "Apel",
    width: 152,
    height: 160,
    render: (s = 1) => (
      <Apple width={Math.round(152 * s)} height={Math.round(160 * s)} />
    ),
  },
  strawberry: {
    label: "Stroberi",
    width: 136,
    height: 150,
    render: (s = 1) => (
      <Strawberry width={Math.round(136 * s)} height={Math.round(150 * s)} />
    ),
  },
};

// Koordinat panggung taman (aman di dalam SAFE_AREA 10%)
const BASKET_CENTER_X = 965;
const BASKET_BOTTOM = 130;
const BASKET_ENTRY_POINT: Point2D = { x: BASKET_CENTER_X, y: 782 };
const FRUIT_DISPLAY_CENTER: Point2D = { x: BASKET_CENTER_X, y: 392 };

const BOBO_HOME_LEFT = 1416;
const BOBO_WIDTH = 296;
const BOBO_HEIGHT = 304;

function getActiveRound(
  frame: number,
  timeline: Ep4Timeline,
): FruitCountRoundTimeline | null {
  for (const round of timeline.rounds) {
    if (frame >= round.startFrame && frame < round.endFrame) {
      return round;
    }
  }
  return null;
}

function getMilaState(
  frame: number,
  timeline: Ep4Timeline,
): { expression: MilaExpression; handPose: MilaHandPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.stomachGrowlStart) {
      return { expression: "happy", handPose: "wave" };
    }
    if (frame < timeline.intro.line3.startFrame) {
      return { expression: "surprised", handPose: "point" };
    }
    return { expression: "happy", handPose: "wave" };
  }

  // Segmen 2–5: Putaran Berhitung Buah
  const round = getActiveRound(frame, timeline);
  if (round) {
    if (frame < round.peekLine.startFrame) {
      return { expression: "happy", handPose: "point" };
    }
    if (frame < round.countLine.startFrame) {
      return { expression: "curious", handPose: "idle" };
    }
    if (frame < round.hudLitFrame) {
      return { expression: "proud", handPose: "point" };
    }
    return { expression: "happy", handPose: "wave" };
  }

  // Segmen 6: Tinjauan & Kuis
  if (frame < timeline.review.endFrame) {
    if (frame < timeline.review.recapLine.endFrame) {
      return { expression: "happy", handPose: "point" };
    }
    if (frame < timeline.review.answerRevealFrame) {
      return { expression: "curious", handPose: "idle" };
    }
    return { expression: "proud", handPose: "wave" };
  }

  // Segmen 7: Outro
  return { expression: "happy", handPose: "wave" };
}

function getBoboState(
  frame: number,
  timeline: Ep4Timeline,
): { expression: BoboExpression; bodyPose: BoboBodyPose } {
  // Segmen 1: Intro (perut kruyuk -> kaget/lapar lucu lalu semangat piknik!)
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.stomachGrowlStart) {
      return { expression: "happy", bodyPose: "clap" };
    }
    if (frame < timeline.intro.line3.startFrame) {
      return { expression: "surprised", bodyPose: "peek" };
    }
    return { expression: "happy", bodyPose: "clap" };
  }

  // Segmen 2–5: Putaran Berhitung Buah
  const round = getActiveRound(frame, timeline);
  if (round) {
    if (frame < round.peekLine.startFrame) {
      return { expression: "happy", bodyPose: "idle" };
    }
    if (frame < round.countLine.startFrame) {
      return { expression: "curious", bodyPose: "peek" };
    }
    if (frame < round.hudLitFrame) {
      return { expression: "happy", bodyPose: "idle" };
    }
    if (
      round.celebrationPose === "jump" &&
      frame < round.celebrationLine.endFrame
    ) {
      const hopPhase = Math.floor((frame - round.hudLitFrame) / 26) % 2;
      return {
        expression: "laughing",
        bodyPose: hopPhase === 0 ? "jump" : "clap",
      };
    }
    return { expression: "laughing", bodyPose: "clap" };
  }

  // Segmen 6: Tinjauan & Kuis
  if (frame < timeline.review.endFrame) {
    if (frame < timeline.review.recapLine.endFrame) {
      return { expression: "happy", bodyPose: "idle" };
    }
    if (frame < timeline.review.answerRevealFrame) {
      return { expression: "curious", bodyPose: "peek" };
    }
    if (frame >= timeline.review.answerCountTriggers[1] + 18) {
      return { expression: "laughing", bodyPose: "jump" };
    }
    return { expression: "laughing", bodyPose: "clap" };
  }

  // Segmen 7: Outro
  if (frame >= timeline.outro.byeLine.startFrame) {
    return { expression: "happy", bodyPose: "clap" };
  }
  return { expression: "happy", bodyPose: "idle" };
}

/**
 * Keranjang Piknik di tengah bawah (tampil dari Intro sampai akhir Putaran 4 dan di Outro).
 * Menampilkan efek memantul empuk setiap satu buah masuk, plus buah-buahan yang sudah
 * terkumpul menyembul sedikit di bagian dalam keranjang.
 */
const PicnicBasketStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep4Timeline;
  completedRounds: number;
}> = ({ frame, fps, timeline, completedRounds }) => {
  // Sembunyikan keranjang besar di Segmen 6 agar area tengah 100% lapang untuk grid review & kuis
  if (
    frame >= timeline.review.startFrame &&
    frame < timeline.outro.startFrame
  ) {
    return null;
  }

  const enter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  // Efek empuk keranjang menerima buah yang jatuh
  const activeRound = getActiveRound(frame, timeline);
  let basketPop = 1;
  if (activeRound) {
    for (const trig of activeRound.countTriggerFrames) {
      const impactFrame = trig + Math.round(activeRound.fruitDropDurationFrames * 0.72);
      const local = frame - impactFrame;
      if (local >= 0 && local < 18) {
        basketPop = Math.max(
          basketPop,
          1 + Math.sin((local / 18) * Math.PI) * 0.06,
        );
      }
    }
  }

  const isOutro = frame >= timeline.outro.startFrame;
  const basketWidth = isOutro ? 232 : 300;
  const basketHeight = isOutro ? 205 : 265;
  const basketBottom = isOutro ? 88 : BASKET_BOTTOM;

  return (
    <div
      style={{
        position: "absolute",
        left: BASKET_CENTER_X - basketWidth / 2,
        bottom: basketBottom,
        width: basketWidth,
        height: basketHeight,
        zIndex: isOutro ? 6 : 5,
        opacity: enter,
        transform: `scale(${interpolate(enter, [0, 1], [0.85, 1]) * basketPop})`,
        transformOrigin: "center bottom",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      {/* Buah-buahan yang sudah masuk menyembul lembut di atas bibir keranjang */}
      {completedRounds >= 1 && (
        <div
          style={{
            position: "absolute",
            bottom: basketHeight * 0.44,
            left: basketWidth * 0.14,
            zIndex: 1,
            transform: "rotate(-12deg)",
          }}
        >
          <Watermelon
            width={Math.round(basketWidth * 0.36)}
            height={Math.round(basketWidth * 0.28)}
          />
        </div>
      )}
      {completedRounds >= 2 && (
        <div
          style={{
            position: "absolute",
            bottom: basketHeight * 0.46,
            right: basketWidth * 0.14,
            zIndex: 1,
            transform: "rotate(10deg)",
          }}
        >
          <Banana
            width={Math.round(basketWidth * 0.34)}
            height={Math.round(basketWidth * 0.28)}
          />
        </div>
      )}
      {completedRounds >= 3 && (
        <div
          style={{
            position: "absolute",
            bottom: basketHeight * 0.47,
            left: basketWidth * 0.34,
            zIndex: 2,
          }}
        >
          <Apple
            width={Math.round(basketWidth * 0.28)}
            height={Math.round(basketWidth * 0.29)}
          />
        </div>
      )}
      {completedRounds >= 4 && (
        <div
          style={{
            position: "absolute",
            bottom: basketHeight * 0.45,
            right: basketWidth * 0.32,
            zIndex: 2,
            transform: "rotate(8deg)",
          }}
        >
          <Strawberry
            width={Math.round(basketWidth * 0.24)}
            height={Math.round(basketWidth * 0.26)}
          />
        </div>
      )}

      {/* Keranjang Piknik di depan lapisan buah yang menyembul */}
      <div style={{ position: "relative", zIndex: 3 }}>
        <PicnicBasket width={basketWidth} height={basketHeight} />
      </div>
    </div>
  );
};

/**
 * Area pajang & animasi jatuh buah (Segmen 2–5), CountNumberPop, dan WordBadge.
 */
const FruitCountingStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep4Timeline;
}> = ({ frame, fps, timeline }) => {
  const round = getActiveRound(frame, timeline);
  if (!round) {
    return null;
  }

  const fruitSpec = FRUIT_VISUAL_SPEC[round.fruit];
  const slots = getFruitDisplaySlots(round.count, FRUIT_DISPLAY_CENTER);
  const isGuessing = frame >= round.guessStart && frame < round.guessEnd;
  const guessDuration = round.guessEnd - round.guessStart;

  // Tentukan CountNumberPop yang sedang aktif (1..count) tepat di atas keranjang
  let activeCountPop: { num: number; localFrame: number; dur: number } | null =
    null;
  for (let i = 0; i < round.countTriggerFrames.length; i++) {
    const startF = round.countTriggerFrames[i];
    const nextStartF =
      i + 1 < round.countTriggerFrames.length
        ? round.countTriggerFrames[i + 1]
        : round.badgeRevealFrame + 6;
    const dur = Math.max(18, nextStartF - startF);
    if (frame >= startF && frame < startF + dur) {
      activeCountPop = {
        num: i + 1,
        localFrame: frame - startF,
        dur,
      };
    }
  }

  const showWordBadge = frame >= round.badgeRevealFrame;

  return (
    <>
      {/* WordBadge ("1 SEMANGKA", "2 PISANG", "3 APEL", "4 STROBERI") di atas SAFE_AREA */}
      {showWordBadge && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 18,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 8,
          }}
        >
          <WordBadge
            word={round.badgeWord}
            localFrame={frame - round.badgeRevealFrame}
            durationInFrames={round.endFrame - round.badgeRevealFrame}
            accentColor={round.accentColor}
          />
        </div>
      )}

      {/* CountNumberPop: angka besar bulat ramah balita tepat di atas keranjang */}
      {activeCountPop && !showWordBadge && (
        <div
          style={{
            position: "absolute",
            bottom: BASKET_BOTTOM + 278,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 8,
          }}
        >
          <CountNumberPop
            number={activeCountPop.num}
            localFrame={activeCountPop.localFrame}
            durationInFrames={activeCountPop.dur}
            accentColor={round.accentColor}
          />
        </div>
      )}

      {/* 1..4 buah tersusun lega di tengah atas, bergoyang berurutan saat jeda, lalu meluncur masuk keranjang */}
      {slots.map((slot, idx) => {
        const appearFrame = round.fruitAppearFrames[idx] ?? round.startFrame;
        if (frame < appearFrame) {
          return null;
        }

        const enter = spring({
          frame: frame - appearFrame,
          fps,
          config: { damping: 18, stiffness: 115, mass: 0.9 },
        });

        const dropStart = round.countTriggerFrames[idx];
        const isDropping = frame >= dropStart;

        const dropTf = isDropping
          ? calculateFruitDropToBasket({
              localFrame: frame - dropStart,
              durationInFrames: round.fruitDropDurationFrames,
              startPos: slot,
              basketEntry: BASKET_ENTRY_POINT,
              arcHeight: 85,
            })
          : {
              x: slot.x,
              y:
                slot.y +
                Math.sin(((frame + idx * 14) / fps) * Math.PI * 1.4) * 4,
              scale: interpolate(enter, [0, 1], [0.65, 1]),
              rotation: 0,
              opacity: enter,
              behindBasketRim: false,
            };

        if (dropTf.opacity <= 0.01) {
          return null;
        }

        // Selama jeda interaktif >= 3 detik, buah bergoyang halus secara berurutan (1 -> 2 -> 3 -> 4)
        const sliceLen = guessDuration / round.count;
        const wiggleStart = round.guessStart + Math.floor(idx * sliceLen);
        const wiggleEnd =
          round.guessStart + Math.ceil((idx + 1) * sliceLen) + 6;
        const wiggleActive =
          isGuessing && !isDropping && frame >= wiggleStart && frame < wiggleEnd;

        return (
          <div
            key={`${round.fruit}-${idx}`}
            style={{
              position: "absolute",
              left: dropTf.x - fruitSpec.width / 2,
              top: dropTf.y - fruitSpec.height / 2,
              width: fruitSpec.width,
              height: fruitSpec.height,
              zIndex: dropTf.behindBasketRim ? 3 : 6,
              opacity: dropTf.opacity,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${dropTf.scale}) rotate(${dropTf.rotation}deg)`,
              transformOrigin: "center center",
              pointerEvents: "none",
            }}
          >
            <GentleWiggle
              active={wiggleActive}
              localFrame={frame - wiggleStart}
              durationInFrames={Math.max(18, wiggleEnd - wiggleStart)}
              auraColor={round.auraColor}
              auraSize={Math.max(fruitSpec.width, fruitSpec.height) + 34}
            >
              {fruitSpec.render(1)}
            </GentleWiggle>
          </div>
        );
      })}
    </>
  );
};

/**
 * Segmen 6: Tinjauan Cepat (1 Semangka, 2 Pisang, 3 Apel, 4 Stroberi)
 * lalu Tebakan Terakhir perbandingan 2 Pisang vs 4 Stroberi (jawaban: 2 Pisang).
 */
const ReviewAndQuizStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep4Timeline;
}> = ({ frame, fps, timeline }) => {
  const { review } = timeline;
  if (frame < review.startFrame || frame >= review.endFrame) {
    return null;
  }

  const enter = spring({
    frame: frame - review.startFrame,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const exitOpacity = interpolate(
    frame,
    [review.endFrame - 18, review.endFrame],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Fase 6A: Tinjauan 4 buah berangka (selama ep4_20)
  if (frame < review.quizPromptLine.startFrame) {
    const local = frame - review.recapLine.startFrame;
    const dur = review.recapLine.durationInFrames;
    let focusIndex = -1;
    if (local >= dur * 0.25) {
      const progress = (local - dur * 0.25) / (dur * 0.75);
      focusIndex = Math.min(3, Math.max(0, Math.floor(progress * 4)));
    }

    const recapCards: ReadonlyArray<{
      fruit: Ep4FruitId;
      count: 1 | 2 | 3 | 4;
      label: string;
      accent: string;
    }> = [
      {
        fruit: "watermelon",
        count: 1,
        label: "1 Semangka",
        accent: PALETTE.accents.coralRose,
      },
      {
        fruit: "banana",
        count: 2,
        label: "2 Pisang",
        accent: PALETTE.accents.butterYellow,
      },
      {
        fruit: "apple",
        count: 3,
        label: "3 Apel",
        accent: PALETTE.accents.peachApricot,
      },
      {
        fruit: "strawberry",
        count: 4,
        label: "4 Stroberi",
        accent: PALETTE.accents.mintGreen,
      },
    ];

    return (
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.top + 160,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: enter * exitOpacity,
          transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 300px)",
            gap: 22,
          }}
        >
          {recapCards.map((card, idx) => {
            const isFocus = focusIndex === idx;
            return (
              <div
                key={card.fruit}
                style={{
                  height: 226,
                  backgroundColor: PALETTE.neutral.cloudWhite,
                  border: `${isFocus ? 5 : 3}px solid ${
                    isFocus ? STROKE.color : PALETTE.neutral.warmSand
                  }`,
                  boxShadow: isFocus ? `0 8px 0 ${card.accent}` : "none",
                  borderRadius: 28,
                  padding: "12px 14px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transform: `scale(${isFocus ? 1.05 : 1})`,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: card.count === 4 ? 6 : 8,
                    maxWidth: 240,
                  }}
                >
                  {Array.from({ length: card.count }).map((_, i) => (
                    <div key={i}>
                      {FRUIT_VISUAL_SPEC[card.fruit].render(
                        card.count === 1
                          ? 0.56
                          : card.count === 2
                            ? 0.5
                            : card.count === 3
                              ? 0.44
                              : 0.42,
                      )}
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    fontFamily: TYPOGRAPHY.fontFamily,
                    fontSize: 27,
                    fontWeight: TYPOGRAPHY.weights.bold,
                    color: PALETTE.neutral.outlineInk,
                  }}
                >
                  {card.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Fase 6B: Tebakan Terakhir — 2 Pisang vs 4 Stroberi (jawaban: 2 Pisang)
  const quizEnter = spring({
    frame: frame - review.quizPromptLine.startFrame,
    fps,
    config: { damping: 20, stiffness: 105 },
  });
  const isGuessing = frame >= review.guessStart && frame < review.guessEnd;
  const isAnswered = frame >= review.answerRevealFrame;
  const answerSpring = isAnswered
    ? spring({
        frame: frame - review.answerRevealFrame,
        fps,
        config: { damping: 18, stiffness: 115 },
      })
    : 0;
  const showQuizHint =
    isGuessing && frame >= review.guessStart + Math.round(fps * 1.4);

  const [c1, c2] = review.answerCountTriggers;
  let quizPop: { num: 1 | 2; localFrame: number; dur: number } | null = null;
  if (frame >= c1 && frame < c2) {
    quizPop = { num: 1, localFrame: frame - c1, dur: Math.max(16, c2 - c1) };
  } else if (frame >= c2 && frame < c2 + 34) {
    quizPop = { num: 2, localFrame: frame - c2, dur: 34 };
  }

  return (
    <>
      {isAnswered && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 16,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 8,
          }}
        >
          <WordBadge
            word="2 PISANG"
            localFrame={frame - review.answerRevealFrame}
            durationInFrames={review.endFrame - review.answerRevealFrame}
            accentColor={PALETTE.accents.butterYellow}
          />
        </div>
      )}

      {/* Angka hitung "1" lalu "2" di tengah bawah kartu 2 Pisang saat Mila berhitung */}
      {quizPop && (
        <div
          style={{
            position: "absolute",
            bottom: 136,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 9,
          }}
        >
          <CountNumberPop
            number={quizPop.num}
            localFrame={quizPop.localFrame}
            durationInFrames={quizPop.dur}
            accentColor={PALETTE.accents.butterYellow}
          />
        </div>
      )}

      {/* Dua kartu perbandingan bersih: 2 Pisang (kiri) vs 4 Stroberi (kanan) */}
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.top + 188,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 36,
          opacity: quizEnter * exitOpacity,
          transform: `translateY(${interpolate(quizEnter, [0, 1], [24, 0])}px)`,
        }}
      >
        {/* Kartu Kiri: 2 Pisang (Jawaban Benar) */}
        <GentleWiggle
          active={showQuizHint}
          localFrame={frame - (review.guessStart + Math.round(fps * 1.4))}
          durationInFrames={
            review.guessEnd - (review.guessStart + Math.round(fps * 1.4))
          }
          auraColor={PALETTE.environment.sunlightButter}
          auraSize={350}
        >
          <div
            style={{
              width: 310,
              height: 300,
              backgroundColor: isAnswered
                ? PALETTE.environment.sunlightButter
                : PALETTE.neutral.cloudWhite,
              border: `${isAnswered ? 5 : 4}px solid ${
                isAnswered ? STROKE.color : PALETTE.neutral.warmSand
              }`,
              boxShadow: isAnswered
                ? `0 8px 0 ${PALETTE.accents.butterYellow}`
                : "none",
              borderRadius: 30,
              padding: 18,
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              transform: `scale(${
                isAnswered ? interpolate(answerSpring, [0, 1], [1, 1.08]) : 1
              })`,
            }}
          >
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
              }}
            >
              {FRUIT_VISUAL_SPEC.banana.render(0.66)}
              {FRUIT_VISUAL_SPEC.banana.render(0.66)}
            </div>
            <div
              style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 30,
                fontWeight: TYPOGRAPHY.weights.bold,
                color: PALETTE.neutral.outlineInk,
              }}
            >
              Pisang
            </div>
          </div>
        </GentleWiggle>

        {/* Kartu Kanan: 4 Stroberi */}
        <div
          style={{
            width: 310,
            height: 300,
            backgroundColor: PALETTE.neutral.cloudWhite,
            border: `4px solid ${PALETTE.neutral.warmSand}`,
            borderRadius: 30,
            padding: 18,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: isAnswered ? 0.45 : 1,
          }}
        >
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 6,
              alignItems: "center",
              justifyItems: "center",
            }}
          >
            {FRUIT_VISUAL_SPEC.strawberry.render(0.62)}
            {FRUIT_VISUAL_SPEC.strawberry.render(0.62)}
            {FRUIT_VISUAL_SPEC.strawberry.render(0.62)}
            {FRUIT_VISUAL_SPEC.strawberry.render(0.62)}
          </div>
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.weights.bold,
              color: PALETTE.neutral.outlineInk,
            }}
          >
            Stroberi
          </div>
        </div>
      </div>
    </>
  );
};

/**
 * Episode 4: Perut Bobo Lapar! (Berhitung 1-4 & Buah)
 * Format YouTube 16:9 (1920x1080, 30 fps), gaya pastel low-stimulation ramah balita.
 * Props dasar HostMila & SidekickBobo tidak diubah; anggukan berhitung dan getaran
 * perut lapar diterapkan melalui wrapper transformasi.
 */
export const Episode4: React.FC<Episode4Props> = ({
  manifest = null,
  enableMissingAudioFallback = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timeline = useMemo(
    () => buildEp4Timeline(manifest, fps),
    [manifest, fps],
  );

  // Auto-blink deterministik independen untuk Mila & Bobo
  const milaBlinking = useAutoBlink(31);
  const boboBlinking = useAutoBlink(79);

  const milaMouthState = getSpeakingMouthState(
    frame,
    timeline.speechWindows,
    fps,
  );
  const milaState = getMilaState(frame, timeline);
  const boboState = getBoboState(frame, timeline);

  // Gerakan bernapas sangat halus
  const milaBreathY = Math.sin((frame / fps) * Math.PI * 0.9) * 2.5;
  const boboBreathY = Math.sin(((frame + 16) / fps) * Math.PI * 0.95) * 2.5;

  // Gerakan tambahan Bobo melalui wrapper transformasi (tanpa ubah props SidekickBobo):
  // 1. Getaran halus perut lapar saat Intro (stomachGrowlStart..stomachGrowlEnd)
  const tummyWiggle = calculateHungryTummyWiggle(
    frame,
    timeline.intro.stomachGrowlStart,
    timeline.intro.stomachGrowlEnd,
    fps,
  );
  // 2. Anggukan ritmis lembut setiap satu buah jatuh terhitung
  const countingNod = calculateCountingNodOffset(
    frame,
    timeline.allCountNodTriggers,
    fps,
  );

  // Di Segmen 7 (Outro), Mila & Bobo meluncur akrab mengapit PicnicBasket di tengah
  const outroMove =
    frame >= timeline.outro.startFrame
      ? spring({
          frame: frame - timeline.outro.startFrame,
          fps,
          config: { damping: 24, stiffness: 80, mass: 1.1 },
        })
      : 0;
  const milaShiftX = interpolate(outroMove, [0, 1], [0, 260]);
  const boboLeftX = interpolate(outroMove, [0, 1], [BOBO_HOME_LEFT, 1110]);

  // Hitung progres angka di PicnicProgressHud (1..4)
  let completedCount = 0;
  let latestLitAtFrame = 0;
  for (const r of timeline.rounds) {
    if (frame >= r.hudLitFrame) {
      completedCount += 1;
      latestLitAtFrame = r.hudLitFrame;
    }
  }

  const hudFadeIn = interpolate(
    frame,
    [timeline.intro.line3.startFrame, timeline.intro.line3.startFrame + 18],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const hudFadeOut = interpolate(
    frame,
    [timeline.outro.startFrame, timeline.outro.startFrame + 18],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const hudOpacity = hudFadeIn * hudFadeOut;

  const showStomachWave =
    frame >= timeline.intro.stomachGrowlStart &&
    frame < timeline.intro.stomachGrowlEnd;

  // Fade-in & fade-out lembut episode
  const episodeFadeIn = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const episodeFadeOut = interpolate(
    frame,
    [timeline.totalDurationInFrames - 24, timeline.totalDurationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Durasi BGM dengan crossfade halus 2 detik di Segmen 7
  const mainBgmDuration = Math.min(
    timeline.totalDurationInFrames,
    timeline.outro.startFrame + timeline.bgmCrossfadeFrames,
  );
  const outroBgmDuration = Math.max(
    1,
    timeline.totalDurationInFrames - timeline.outro.startFrame,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.environment.skyHorizon }}>
      {/* Lapisan Visual Utama */}
      <AbsoluteFill style={{ opacity: episodeFadeIn * episodeFadeOut }}>
        {/* Latar Taman Pastel 1920x1080 */}
        <ParkBg />

        {/* PicnicProgressHud (1, 2, 3, 4) di pojok kanan atas dalam SAFE_AREA 10% (bersih di bawah matahari) */}
        {hudOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.top + 168,
              right: SAFE_AREA.left + 8,
              zIndex: 8,
            }}
          >
            <PicnicProgressHud
              completedCount={completedCount}
              latestLitAtFrame={latestLitAtFrame}
              opacity={hudOpacity}
            />
          </div>
        )}

        {/* Indikator SoundWaveCue lembut di dekat perut Bobo saat perut berbunyi kruyuk (Intro) */}
        {showStomachWave && (
          <div
            style={{
              position: "absolute",
              left: BOBO_HOME_LEFT - 148,
              bottom: 196,
              zIndex: 7,
            }}
          >
            <SoundWaveCue
              localFrame={frame - timeline.intro.stomachGrowlStart}
              durationInFrames={
                timeline.intro.stomachGrowlEnd -
                timeline.intro.stomachGrowlStart
              }
              accentColor={PALETTE.accents.peachApricot}
              width={180}
              height={84}
            />
          </div>
        )}

        {/* Keranjang Piknik di tengah bawah */}
        <PicnicBasketStage
          frame={frame}
          fps={fps}
          timeline={timeline}
          completedRounds={completedCount}
        />

        {/* Segmen 2–5: Area pajang buah 1–4 + animasi jatuh + CountNumberPop + WordBadge */}
        <FruitCountingStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 6: Tinjauan 4 buah & Kuis 2 Pisang vs 4 Stroberi */}
        <ReviewAndQuizStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 7: Banner Penutup "SAMPAI JUMPA!" */}
        {frame >= timeline.outro.byeLine.startFrame && (
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.top + 38,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              zIndex: 8,
            }}
          >
            <WordBadge
              word="SAMPAI JUMPA!"
              localFrame={frame - timeline.outro.byeLine.startFrame}
              durationInFrames={
                timeline.outro.endFrame - timeline.outro.byeLine.startFrame
              }
              accentColor={PALETTE.accents.mintGreen}
            />
          </div>
        )}

        {/* HostMila di sisi kiri (dalam safe-area 10%) */}
        <div
          style={{
            position: "absolute",
            left: SAFE_AREA.left + 8,
            bottom: 118,
            zIndex: 5,
            transform: `translate(${milaShiftX}px, ${milaBreathY}px)`,
          }}
        >
          <HostMila
            expression={milaState.expression}
            mouthState={milaMouthState}
            isBlinking={milaBlinking}
            handPose={milaState.handPose}
            width={392}
            height={462}
          />
        </div>

        {/* SidekickBobo di kanan bawah dengan wrapper transformasi perut lapar & anggukan hitung */}
        <div
          style={{
            position: "absolute",
            left: boboLeftX,
            bottom: 122,
            zIndex: 5,
            transform: `translate(${tummyWiggle.translateX}px, ${boboBreathY + countingNod.translateY}px) rotate(${tummyWiggle.rotateDeg + countingNod.rotateDeg}deg) scale(${tummyWiggle.scaleX}, ${tummyWiggle.scaleY})`,
            transformOrigin: "center 84%",
          }}
        >
          <SidekickBobo
            expression={boboState.expression}
            isBlinking={boboBlinking}
            bodyPose={boboState.bodyPose}
            width={BOBO_WIDTH}
            height={BOBO_HEIGHT}
          />
        </div>
      </AbsoluteFill>

      {/* =================================================================== */}
      {/* LAPISAN AUDIO (BGM CROSSFADE, 24 TTS MILA, DAN SFX RAMAH BALITA)    */}
      {/* =================================================================== */}

      {/* BGM Utama (Segmen 1–6, loop, fade-in 1 dtk, crossfade keluar 2 dtk) */}
      <Sequence durationInFrames={mainBgmDuration} name="BGM: Playful Soft">
        <SafeAudio
          src={EP4_AUDIO.bgm.playfulSoft}
          volume={AUDIO_VOLUME.bgm}
          loop
          fadeInFrames={AUDIO_FADE_FRAMES.bgmFadeIn}
          fadeOutFrames={timeline.bgmCrossfadeFrames}
          durationInFrames={mainBgmDuration}
          enableMissingAudioFallback={enableMissingAudioFallback}
          name="bgm_playful_soft.mp3"
        />
      </Sequence>

      {/* BGM Outro (Segmen 7, crossfade masuk 2 dtk, fade-out 2 dtk di akhir) */}
      <Sequence
        from={timeline.outro.startFrame}
        durationInFrames={outroBgmDuration}
        name="BGM: Calm Outro"
      >
        <SafeAudio
          src={EP4_AUDIO.bgm.calmOutro}
          volume={AUDIO_VOLUME.bgm}
          loop
          fadeInFrames={timeline.bgmCrossfadeFrames}
          fadeOutFrames={timeline.bgmCrossfadeFrames}
          durationInFrames={outroBgmDuration}
          enableMissingAudioFallback={enableMissingAudioFallback}
          name="bgm_calm_outro.mp3"
        />
      </Sequence>

      {/* 24 Klip TTS Narator Mila */}
      {timeline.allLines.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.durationInFrames}
          name={`TTS: ${line.id}`}
        >
          <SafeAudio
            src={line.src}
            volume={AUDIO_VOLUME.tts}
            enableMissingAudioFallback={enableMissingAudioFallback}
            name={line.id}
          />
        </Sequence>
      ))}

      {/* Seluruh SFX (Perut Kruyuk, Pop Buah, Bobo Hmm, Sparkle Correct, Bobo Boing) */}
      {timeline.sfxEvents.map((sfx) => (
        <Sequence
          key={sfx.key}
          from={sfx.startFrame}
          durationInFrames={sfx.durationInFrames}
          name={`SFX: ${sfx.key}`}
        >
          <SafeAudio
            src={sfx.src}
            volume={AUDIO_VOLUME.sfx}
            fadeInFrames={AUDIO_FADE_FRAMES.sfxSoftFade}
            enableMissingAudioFallback={enableMissingAudioFallback}
            name={sfx.key}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
