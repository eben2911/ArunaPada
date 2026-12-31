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
  BlueBucket,
  ColorBall,
  GreenBush,
  RubberDuck,
  type ColorBallColor,
} from "../../assets/objects";
import {
  BallCollectionHud,
  GentleWiggle,
  SafeAudio,
  WordBadge,
  getSpeakingMouthState,
  useAutoBlink,
} from "../../components/animations";
import {
  AUDIO_FADE_FRAMES,
  AUDIO_VOLUME,
  type AudioManifest,
} from "../../design/audioConfig";
import { PALETTE, SAFE_AREA, STROKE, TYPOGRAPHY } from "../../design/palette";
import {
  EP2_AUDIO,
  buildEp2Timeline,
  type ColorRoundTimeline,
  type Ep2HiderObjectId,
  type Ep2Side,
  type Ep2Timeline,
} from "./ep2-timeline";

export type Episode2Props = {
  manifest?: AudioManifest | null;
  enableMissingAudioFallback?: boolean;
};

const ALL_COLORS: readonly ColorBallColor[] = ["red", "yellow", "blue", "green"];

const COLOR_META: Record<
  ColorBallColor,
  { label: string; accentColor: string; auraColor: string }
> = {
  red: {
    label: "Merah",
    accentColor: PALETTE.accents.coralRose,
    auraColor: PALETTE.accents.blushPink,
  },
  yellow: {
    label: "Kuning",
    accentColor: PALETTE.accents.butterYellow,
    auraColor: PALETTE.environment.sunlightButter,
  },
  blue: {
    label: "Biru",
    accentColor: PALETTE.accents.powderBlue,
    auraColor: PALETTE.environment.skyBlue,
  },
  green: {
    label: "Hijau",
    accentColor: PALETTE.accents.mintGreen,
    auraColor: PALETTE.environment.meadowGreen,
  },
};

function renderHiderObject(objectId: Ep2HiderObjectId): React.ReactNode {
  switch (objectId) {
    case "blueBucket":
      return <BlueBucket width={245} height={245} />;
    case "apple":
      return <Apple width={225} height={236} />;
    case "rubberDuck":
      return <RubberDuck width={250} height={238} />;
    case "greenBush":
      return <GreenBush width={300} height={214} />;
  }
}

// Koordinat horizontal pusat dua objek penyembunyi di area lapang tengah
const OBJECT_CENTER_X: Record<Ep2Side, number> = {
  left: 785,
  right: 1145,
};

// Posisi dasar Bobo di sisi kanan bawah (dalam safe-area 10%)
const BOBO_HOME_LEFT = 1416;
const BOBO_WIDTH = 296;
const BOBO_HEIGHT = 304;

function getActiveRound(
  frame: number,
  timeline: Ep2Timeline,
): ColorRoundTimeline | null {
  for (const round of timeline.rounds) {
    if (frame >= round.startFrame && frame < round.endFrame) {
      return round;
    }
  }
  return null;
}

function getMilaState(
  frame: number,
  timeline: Ep2Timeline,
): { expression: MilaExpression; handPose: MilaHandPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.ballsRollStartFrame) {
      return { expression: "happy", handPose: "wave" };
    }
    if (frame < timeline.intro.line3.startFrame) {
      return { expression: "surprised", handPose: "point" };
    }
    return { expression: "happy", handPose: "wave" };
  }

  // Segmen 2–5: Putaran Bola Warna
  const round = getActiveRound(frame, timeline);
  if (round) {
    if (frame < round.peekWrongLine.startFrame) {
      return { expression: "happy", handPose: "point" };
    }
    if (frame < round.guessEnd) {
      return { expression: "curious", handPose: "idle" };
    }
    if (frame < round.collectedFrame) {
      return { expression: "proud", handPose: "point" };
    }
    return { expression: "happy", handPose: "wave" };
  }

  // Segmen 6: Tinjauan & Tebakan Terakhir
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
  timeline: Ep2Timeline,
): { expression: BoboExpression; bodyPose: BoboBodyPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.ballsRollStartFrame) {
      return { expression: "happy", bodyPose: "clap" };
    }
    if (frame < timeline.intro.line3.startFrame) {
      return { expression: "sad", bodyPose: "idle" };
    }
    return { expression: "happy", bodyPose: "idle" };
  }

  // Segmen 2–5: Putaran Bola Warna
  const round = getActiveRound(frame, timeline);
  if (round) {
    if (frame < round.peekWrongLine.startFrame) {
      return { expression: "happy", bodyPose: "idle" };
    }
    if (frame < round.guessStart) {
      return { expression: "curious", bodyPose: "peek" };
    }
    if (frame < round.ballRevealFrame) {
      return { expression: "curious", bodyPose: "idle" };
    }
    if (frame < round.collectedFrame) {
      return { expression: "surprised", bodyPose: "clap" };
    }
    if (
      round.celebrationPose === "jump" &&
      frame < round.celebrationLine.endFrame
    ) {
      const hopPhase =
        Math.floor((frame - round.collectedFrame) / 26) % 2;
      return {
        expression: "laughing",
        bodyPose: hopPhase === 0 ? "jump" : "clap",
      };
    }
    return { expression: "laughing", bodyPose: "clap" };
  }

  // Segmen 6: Tinjauan & Kuis Merah
  if (frame < timeline.review.endFrame) {
    if (frame < timeline.review.recapLine.endFrame) {
      return { expression: "happy", bodyPose: "idle" };
    }
    if (frame < timeline.review.answerRevealFrame) {
      return { expression: "curious", bodyPose: "peek" };
    }
    if (frame < timeline.review.answerRevealFrame + 36) {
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
 * Menghitung posisi X dan rotasi geleng kepala halus Bobo saat mendekat
 * untuk mengintip objek yang salah, lalu kembali ke sisi kanan dengan mulus.
 */
function getBoboMovement(
  frame: number,
  fps: number,
  timeline: Ep2Timeline,
): { leftX: number; tiltDeg: number } {
  // Segmen 7 Outro: Bobo meluncur mendekati Mila di tengah
  if (frame >= timeline.outro.startFrame) {
    const move = spring({
      frame: frame - timeline.outro.startFrame,
      fps,
      config: { damping: 24, stiffness: 80, mass: 1.1 },
    });
    return {
      leftX: interpolate(move, [0, 1], [BOBO_HOME_LEFT, 1020]),
      tiltDeg: 0,
    };
  }

  const round = getActiveRound(frame, timeline);
  if (!round) {
    return { leftX: BOBO_HOME_LEFT, tiltDeg: 0 };
  }

  // Target posisi Bobo tepat di samping objek yang salah agar jelas sedang mengintip objek tersebut
  // Objek kiri berpusat di x=785, objek kanan di x=1145; BOBO_WIDTH=296
  const peekTargetX = round.wrongSide === "right" ? 1170 : 730;

  const peekStart = round.peekWrongLine.startFrame;
  const returnStart = Math.max(peekStart + 30, round.guessStart - 22);

  if (frame < peekStart) {
    return { leftX: BOBO_HOME_LEFT, tiltDeg: 0 };
  }

  const moveIn = spring({
    frame: frame - peekStart,
    fps,
    config: { damping: 22, stiffness: 85, mass: 1.05 },
  });

  const moveOut =
    frame >= returnStart
      ? spring({
          frame: frame - returnStart,
          fps,
          config: { damping: 22, stiffness: 85, mass: 1.05 },
        })
      : 0;

  const blend = Math.max(0, Math.min(1, moveIn - moveOut));
  const leftX = interpolate(blend, [0, 1], [BOBO_HOME_LEFT, peekTargetX]);

  // Geleng kepala bingung sangat lembut saat kata "eh, kosong!" (~boboHmmFrame)
  let tiltDeg = 0;
  if (frame >= round.boboHmmFrame && frame < round.boboHmmFrame + 38) {
    const localShake = frame - round.boboHmmFrame;
    const env = interpolate(localShake, [0, 6, 30, 38], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    tiltDeg = Math.sin((localShake / fps) * Math.PI * 4.5) * 5.5 * env;
  }

  return { leftX, tiltDeg };
}

/**
 * Segmen 1 (Intro): 4 bola warna duduk manis di taman lalu menggelinding pergi
 * dengan lembut saat ep2_02 ("Empat bola warna Bobo menggelinding pergi!").
 */
const IntroRollingBalls: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep2Timeline;
}> = ({ frame, fps, timeline }) => {
  if (frame >= timeline.intro.endFrame) {
    return null;
  }

  const basePositions = [720, 865, 1010, 1155];
  const enter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const rollStart = timeline.intro.ballsRollStartFrame;

  return (
    <>
      {ALL_COLORS.map((color, idx) => {
        const localRoll = Math.max(0, frame - (rollStart + idx * 8));
        const rollProgress = interpolate(localRoll, [0, 75], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        // Smooth ease-in-out cubic untuk gelindingan lembut
        const easedRoll =
          rollProgress * rollProgress * (3 - 2 * rollProgress);
        const dir = idx < 2 ? -1 : 1;
        const shiftX = dir * easedRoll * 1250;
        const rotDeg = dir * easedRoll * 420;
        const opacity = interpolate(rollProgress, [0.7, 1], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <div
            key={color}
            style={{
              position: "absolute",
              left: basePositions[idx] - 66,
              bottom: 146,
              opacity: enter * opacity,
              transform: `translateX(${shiftX}px) scale(${interpolate(enter, [0, 1], [0.75, 1])}) rotate(${rotDeg}deg)`,
            }}
          >
            <ColorBall color={color} width={132} height={132} />
          </div>
        );
      })}
    </>
  );
};

/**
 * Segmen 2–5: Dua objek penyembunyi berjarak lega di tengah taman,
 * GentleWiggle pada objek target saat jeda interaktif ≥ 3 detik,
 * serta bola warna melompat keluar + WordBadge saat reveal.
 */
const HideAndSeekStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep2Timeline;
}> = ({ frame, fps, timeline }) => {
  const round = getActiveRound(frame, timeline);
  if (!round) {
    return null;
  }

  const enter = spring({
    frame: Math.max(0, frame - round.objectsAppearFrame),
    fps,
    config: { damping: 20, stiffness: 105, mass: 0.95 },
  });

  const exitOpacity = interpolate(
    frame,
    [round.endFrame - 16, round.endFrame],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const isGuessing = frame >= round.guessStart && frame < round.guessEnd;
  const isRevealed = frame >= round.ballRevealFrame;
  const colorMeta = COLOR_META[round.targetColor];

  const revealSpring = isRevealed
    ? spring({
        frame: frame - round.ballRevealFrame,
        fps,
        config: { damping: 18, stiffness: 115, mass: 0.95 },
      })
    : 0;

  // Bola melompat keluar dari balik objek benar dengan kurva parabola lembut
  const correctX = OBJECT_CENTER_X[round.correctSide];
  const ballHopArcY = isRevealed
    ? -Math.sin(Math.min(1, revealSpring) * Math.PI) * 115
    : 0;
  // Setelah melompat, bola mendarat manis tepat di tengah antara kedua objek atau di depan objek benar
  const ballTargetX = 965;
  const ballX = interpolate(revealSpring, [0, 1], [correctX, ballTargetX]);
  const ballFloatY =
    isRevealed && frame > round.ballRevealFrame + 24
      ? Math.sin(((frame - round.ballRevealFrame) / fps) * Math.PI * 1.6) * 5
      : 0;

  // Saat bola sudah ditemukan, objek yang salah sedikit meredup agar mata fokus ke bola
  const renderObjectSlot = (side: Ep2Side, objectId: Ep2HiderObjectId) => {
    const isCorrect = side === round.correctSide;
    const wiggleActive = isGuessing && isCorrect;
    const slotOpacity =
      enter *
      exitOpacity *
      (isRevealed && !isCorrect ? 0.52 : 1);

    // Geser objek sedikit menjauh sangat halus saat bola mendarat di tengah agar lapang
    const revealSpread =
      isRevealed ? interpolate(revealSpring, [0, 1], [0, side === "left" ? -34 : 34]) : 0;

    return (
      <div
        key={side}
        style={{
          position: "absolute",
          left: OBJECT_CENTER_X[side] - 150 + revealSpread,
          width: 300,
          bottom: 148,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          opacity: slotOpacity,
          transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px) scale(${interpolate(enter, [0, 1], [0.84, 1])})`,
        }}
      >
        <GentleWiggle
          active={wiggleActive}
          localFrame={frame - round.guessStart}
          durationInFrames={round.guessEnd - round.guessStart}
          auraColor={colorMeta.auraColor}
          auraSize={275}
        >
          {renderHiderObject(objectId)}
        </GentleWiggle>
      </div>
    );
  };

  return (
    <>
      {/* WordBadge 1 kata besar ("MERAH", "KUNING", "BIRU", "HIJAU") di atas area aman */}
      {isRevealed && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 18,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <WordBadge
            word={round.badgeWord}
            localFrame={frame - round.ballRevealFrame}
            durationInFrames={round.endFrame - round.ballRevealFrame}
            accentColor={colorMeta.accentColor}
          />
        </div>
      )}

      {/* Dua objek penyembunyi berjarak lega di tengah */}
      {renderObjectSlot("left", round.leftObject)}
      {renderObjectSlot("right", round.rightObject)}

      {/* ColorBall melompat lembut keluar dari balik objek yang benar */}
      {isRevealed && (
        <div
          style={{
            position: "absolute",
            left: ballX - 96,
            bottom: 156,
            zIndex: 4,
            opacity: revealSpring * exitOpacity,
            transform: `translateY(${ballHopArcY + ballFloatY}px) scale(${interpolate(revealSpring, [0, 1], [0.55, 1])})`,
          }}
        >
          <ColorBall color={round.targetColor} width={192} height={192} />
        </div>
      )}
    </>
  );
};

/**
 * Segmen 6: Tinjauan 4 bola warna (grid 2x2 rapi di tengah taman) & Tebakan Terakhir (jawaban: Merah).
 */
const ReviewAndQuizStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep2Timeline;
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

  // Sorotan bergilir saat ep2_20 ("Ada merah, kuning, biru, dan hijau.")
  let highlightedColor: ColorBallColor | null = null;
  const recapDur = review.recapLine.durationInFrames;
  const recapLocal = frame - review.recapLine.startFrame;
  if (recapLocal >= recapDur * 0.45 && recapLocal < recapDur) {
    const progress = (recapLocal - recapDur * 0.45) / (recapDur * 0.55);
    const idx = Math.min(3, Math.max(0, Math.floor(progress * 4)));
    highlightedColor = ALL_COLORS[idx];
  }

  const isGuessing = frame >= review.guessStart && frame < review.guessEnd;
  const isAnswered = frame >= review.answerRevealFrame;
  const answerSpring = isAnswered
    ? spring({
        frame: frame - review.answerRevealFrame,
        fps,
        config: { damping: 18, stiffness: 115 },
      })
    : 0;

  return (
    <>
      {isAnswered && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 14,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <WordBadge
            word="MERAH"
            localFrame={frame - review.answerRevealFrame}
            durationInFrames={review.endFrame - review.answerRevealFrame}
            accentColor={COLOR_META.red.accentColor}
          />
        </div>
      )}

      {/* Grid 2x2 empat bola warna di tengah layar (aman di dalam SAFE_AREA) */}
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.top + 168,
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
            gridTemplateColumns: "repeat(2, 286px)",
            gap: 24,
          }}
        >
          {ALL_COLORS.map((color) => {
            const meta = COLOR_META[color];
            const isCorrectWinner = isAnswered && color === "red";
            const isRecapFocus = !isAnswered && highlightedColor === color;
            const isDimmed = isAnswered && color !== "red";

            // Petunjuk GentleWiggle lembut di paruh kedua jeda kuis untuk bola merah
            const showQuizHint =
              isGuessing &&
              color === "red" &&
              frame >= review.guessStart + Math.round(fps * 1.4);

            const cardScale = isCorrectWinner
              ? interpolate(answerSpring, [0, 1], [1, 1.09])
              : isRecapFocus
                ? 1.05
                : 1;

            return (
              <div
                key={color}
                style={{
                  backgroundColor: isCorrectWinner
                    ? PALETTE.accents.blushPink
                    : PALETTE.neutral.cloudWhite,
                  border: `${isCorrectWinner || isRecapFocus ? 5 : 3}px solid ${
                    isCorrectWinner || isRecapFocus
                      ? STROKE.color
                      : PALETTE.neutral.warmSand
                  }`,
                  boxShadow:
                    isCorrectWinner || isRecapFocus
                      ? `0 8px 0 ${meta.accentColor}`
                      : "none",
                  borderRadius: 28,
                  padding: "12px 16px 10px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  height: 226,
                  boxSizing: "border-box",
                  opacity: isDimmed ? 0.45 : 1,
                  transform: `scale(${cardScale})`,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <GentleWiggle
                    active={showQuizHint}
                    localFrame={
                      frame - (review.guessStart + Math.round(fps * 1.4))
                    }
                    durationInFrames={
                      review.guessEnd -
                      (review.guessStart + Math.round(fps * 1.4))
                    }
                    auraColor={meta.auraColor}
                    auraSize={164}
                  >
                    <ColorBall color={color} width={150} height={150} />
                  </GentleWiggle>
                </div>
                <div
                  style={{
                    fontFamily: TYPOGRAPHY.fontFamily,
                    fontSize: 28,
                    fontWeight: TYPOGRAPHY.weights.bold,
                    color: PALETTE.neutral.outlineInk,
                    letterSpacing: "0.03em",
                  }}
                >
                  {meta.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

/**
 * Segmen 7 (Outro): 4 bola warna berjajar ceria di depan Mila & Bobo + "SAMPAI JUMPA!".
 */
const OutroStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep2Timeline;
}> = ({ frame, fps, timeline }) => {
  if (frame < timeline.outro.startFrame) {
    return null;
  }

  const ballsEnter = spring({
    frame: frame - timeline.outro.startFrame,
    fps,
    config: { damping: 20, stiffness: 95 },
  });

  return (
    <>
      {frame >= timeline.outro.byeLine.startFrame && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 38,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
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

      {/* 4 bola warna yang sudah ditemukan berjajar manis di rumput depan */}
      <div
        style={{
          position: "absolute",
          bottom: 56,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 28,
          opacity: ballsEnter,
          transform: `translateY(${interpolate(ballsEnter, [0, 1], [24, 0])}px)`,
          zIndex: 6,
        }}
      >
        {ALL_COLORS.map((color) => (
          <ColorBall key={color} color={color} width={92} height={92} />
        ))}
      </div>
    </>
  );
};

/**
 * Episode 2: Di Mana Bola Warna Bobo?
 * Format YouTube 16:9 (1920x1080, 30 fps), gaya pastel low-stimulation ramah balita.
 */
export const Episode2: React.FC<Episode2Props> = ({
  manifest = null,
  enableMissingAudioFallback = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timeline = useMemo(
    () => buildEp2Timeline(manifest, fps),
    [manifest, fps],
  );

  // Auto-blink deterministik independen untuk Mila & Bobo
  const milaBlinking = useAutoBlink(12);
  const boboBlinking = useAutoBlink(59);

  const milaMouthState = getSpeakingMouthState(
    frame,
    timeline.speechWindows,
    fps,
  );
  const milaState = getMilaState(frame, timeline);
  const boboState = getBoboState(frame, timeline);
  const boboMove = getBoboMovement(frame, fps, timeline);

  // Gerakan bernapas sangat halus
  const milaBreathY = Math.sin((frame / fps) * Math.PI * 0.9) * 2.5;
  const boboBreathY = Math.sin(((frame + 22) / fps) * Math.PI * 0.95) * 2.5;

  // Di Segmen 7 (Outro), Mila meluncur halus mendekati tengah bersama Bobo
  const outroMove =
    frame >= timeline.outro.startFrame
      ? spring({
          frame: frame - timeline.outro.startFrame,
          fps,
          config: { damping: 24, stiffness: 80, mass: 1.1 },
        })
      : 0;
  const milaShiftX = interpolate(outroMove, [0, 1], [0, 340]);

  // Hitung bola yang sudah masuk ke BallCollectionHud
  const collectedColors: ColorBallColor[] = [];
  let latestColor: ColorBallColor | null = null;
  let latestCollectedAtFrame = 0;

  for (const r of timeline.rounds) {
    if (frame >= r.collectedFrame) {
      collectedColors.push(r.targetColor);
      latestColor = r.targetColor;
      latestCollectedAtFrame = r.collectedFrame;
    }
  }

  // HUD muncul dari akhir Intro sampai akhir Segmen 6, lalu fade-out tenang saat Outro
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

  // Fade-in lembut pembuka & fade-out lembut penutup episode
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

        {/* HUD Koleksi 4 Bola Warna di pojok kanan atas (dalam SAFE_AREA 10%, bersih di bawah matahari) */}
        {hudOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.top + 168,
              right: SAFE_AREA.left + 8,
              zIndex: 8,
            }}
          >
            <BallCollectionHud
              collected={collectedColors}
              latestColor={latestColor}
              latestCollectedAtFrame={latestCollectedAtFrame}
              opacity={hudOpacity}
            />
          </div>
        )}

        {/* Segmen 1: 4 bola warna menggelinding pergi di awal cerita */}
        <IntroRollingBalls frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 2–5: 2 objek penyembunyi + GentleWiggle + Reveal ColorBall + WordBadge */}
        <HideAndSeekStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 6: Tinjauan 4 bola & Tebakan Terakhir */}
        <ReviewAndQuizStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 7: Outro 4 bola & "SAMPAI JUMPA!" */}
        <OutroStage frame={frame} fps={fps} timeline={timeline} />

        {/* HostMila di sisi kiri (dalam SAFE_AREA 10%) */}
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

        {/* SidekickBobo (meluncur mulus dari sisi kanan ke dekat objek saat mengintip) */}
        <div
          style={{
            position: "absolute",
            left: boboMove.leftX,
            bottom: 122,
            zIndex: 5,
            transform: `translateY(${boboBreathY}px) rotate(${boboMove.tiltDeg}deg)`,
            transformOrigin: "center 82%",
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
          src={EP2_AUDIO.bgm.playfulSoft}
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
          src={EP2_AUDIO.bgm.calmOutro}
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

      {/* Seluruh SFX (Pop Objek, Bobo Hmm, Sparkle Correct, Bobo Boing) */}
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
