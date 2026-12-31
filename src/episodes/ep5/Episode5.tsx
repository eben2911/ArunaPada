import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PlayroomBg } from "../../assets/backgrounds/PlayroomBg";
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
import { Balloon, SoapBubbles } from "../../assets/objects";
import {
  BREATH_FULL_CYCLE_FRAMES,
  BreathingGuideCircle,
  EmotionCard,
  EmotionProgressHud,
  GentleWiggle,
  SafeAudio,
  SoundWaveCue,
  WordBadge,
  calculateBalloonFloat,
  calculateBreathingPhase,
  calculateSlumpTransform,
  calculateSoapBubblesRise,
  getSpeakingMouthState,
  useAutoBlink,
} from "../../components/animations";
import {
  AUDIO_FADE_FRAMES,
  AUDIO_VOLUME,
  type AudioManifest,
} from "../../design/audioConfig";
import { PALETTE, SAFE_AREA } from "../../design/palette";
import {
  EP5_AUDIO,
  buildEp5Timeline,
  type Ep5Timeline,
} from "./ep5-timeline";

export type Episode5Props = {
  manifest?: AudioManifest | null;
  enableMissingAudioFallback?: boolean;
};

const BOBO_HOME_LEFT = 1416;
const BOBO_WIDTH = 296;
const BOBO_HEIGHT = 304;

function getMilaState(
  frame: number,
  timeline: Ep5Timeline,
): { expression: MilaExpression; handPose: MilaHandPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.balloonAppearFrame) {
      return { expression: "happy", handPose: "wave" };
    }
    return { expression: "happy", handPose: "point" };
  }

  // Segmen 2: Senang
  if (frame < timeline.happy.endFrame) {
    if (frame < timeline.happy.askLine.startFrame) {
      return { expression: "happy", handPose: "point" };
    }
    if (frame < timeline.happy.revealFrame) {
      return { expression: "curious", handPose: "idle" };
    }
    if (frame < timeline.happy.hudLitFrame) {
      return { expression: "proud", handPose: "point" };
    }
    return { expression: "happy", handPose: "wave" };
  }

  // Segmen 3: Kaget
  if (frame < timeline.surprised.endFrame) {
    if (frame < timeline.surprised.balloonPopFrame) {
      return { expression: "curious", handPose: "point" };
    }
    if (frame < timeline.surprised.guessStart) {
      return { expression: "surprised", handPose: "point" };
    }
    if (frame < timeline.surprised.revealFrame) {
      return { expression: "curious", handPose: "idle" };
    }
    if (frame < timeline.surprised.hudLitFrame) {
      return { expression: "proud", handPose: "point" };
    }
    return { expression: "happy", handPose: "idle" };
  }

  // Segmen 4: Sedih (penuh empati & tenang)
  if (frame < timeline.sad.endFrame) {
    if (frame < timeline.sad.revealFrame) {
      return { expression: "curious", handPose: "idle" };
    }
    if (frame < timeline.sad.hudLitFrame) {
      return { expression: "happy", handPose: "point" };
    }
    return { expression: "happy", handPose: "wave" };
  }

  // Segmen 5: Tenang & Latihan Napas + Gelembung
  if (frame < timeline.calm.endFrame) {
    if (frame < timeline.calm.breathingEnd) {
      return { expression: "happy", handPose: "idle" };
    }
    if (frame < timeline.calm.hudLitFrame) {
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
  timeline: Ep5Timeline,
): { expression: BoboExpression; bodyPose: BoboBodyPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.balloonAppearFrame) {
      return { expression: "happy", bodyPose: "clap" };
    }
    return { expression: "happy", bodyPose: "idle" };
  }

  // Segmen 2: Senang (bermain balon ceria!)
  if (frame < timeline.happy.endFrame) {
    if (frame >= timeline.happy.hudLitFrame) {
      const hop = Math.floor((frame - timeline.happy.hudLitFrame) / 28) % 2;
      return { expression: "laughing", bodyPose: hop === 0 ? "jump" : "clap" };
    }
    return { expression: "laughing", bodyPose: "clap" };
  }

  // Segmen 3: Kaget (balon naik -> meletus -> mata terbuka lebar kaget!)
  if (frame < timeline.surprised.endFrame) {
    if (frame < timeline.surprised.balloonPopFrame) {
      return { expression: "happy", bodyPose: "peek" };
    }
    if (frame < timeline.surprised.hudLitFrame) {
      return { expression: "surprised", bodyPose: "peek" };
    }
    return { expression: "surprised", bodyPose: "idle" };
  }

  // Segmen 4: Sedih (ekspresi sad + postur merunduk lembut dari wrapper)
  if (frame < timeline.sad.endFrame) {
    return { expression: "sad", bodyPose: "idle" };
  }

  // Segmen 5: Tenang (latihan napas 2 siklus -> transisi dari sad ke happy tenang -> bermain gelembung!)
  if (frame < timeline.calm.endFrame) {
    // Selama siklus napas pertama Bobo masih agak sedih, di siklus kedua mulai tenang tersenyum
    const breathMidpoint =
      timeline.calm.breathingStart +
      Math.round((timeline.calm.breathingEnd - timeline.calm.breathingStart) / 2);
    if (frame < breathMidpoint) {
      return { expression: "sad", bodyPose: "idle" };
    }
    if (frame < timeline.calm.calmRevealFrame) {
      return { expression: "happy", bodyPose: "idle" };
    }
    if (frame < timeline.calm.hudLitFrame) {
      return { expression: "happy", bodyPose: "clap" };
    }
    const hop = Math.floor((frame - timeline.calm.hudLitFrame) / 26) % 2;
    return { expression: "laughing", bodyPose: hop === 0 ? "jump" : "clap" };
  }

  // Segmen 6: Tinjauan & Kuis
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
 * Area tengah panggung selama Segmen 1–5:
 * - Segmen 1–2: Balloon (intact) melayang lembut + WordBadge "SENANG"
 * - Segmen 3: Balloon memantul makin tinggi -> state="popped" + SoundWaveCue + WordBadge "KAGET"
 * - Segmen 4: Balloon (popped) diam tenang di lantai + WordBadge "SEDIH"
 * - Segmen 5: BreathingGuideCircle (2 siklus penuh 300f) -> WordBadge "TENANG" + SoapBubbles naik pelan
 */
const CenterEmotionPropsStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep5Timeline;
}> = ({ frame, fps, timeline }) => {
  if (frame >= timeline.review.startFrame) {
    return null;
  }

  // 1. Tentukan WordBadge aktif (SENANG / KAGET / SEDIH / TENANG)
  let activeBadge: {
    word: string;
    startFrame: number;
    endFrame: number;
    accentColor: string;
  } | null = null;

  if (
    frame >= timeline.happy.revealFrame &&
    frame < timeline.happy.endFrame
  ) {
    activeBadge = {
      word: "SENANG",
      startFrame: timeline.happy.revealFrame,
      endFrame: timeline.happy.endFrame,
      accentColor: PALETTE.accents.butterYellow,
    };
  } else if (
    frame >= timeline.surprised.revealFrame &&
    frame < timeline.surprised.endFrame
  ) {
    activeBadge = {
      word: "KAGET",
      startFrame: timeline.surprised.revealFrame,
      endFrame: timeline.surprised.endFrame,
      accentColor: PALETTE.accents.peachApricot,
    };
  } else if (
    frame >= timeline.sad.revealFrame &&
    frame < timeline.sad.endFrame
  ) {
    activeBadge = {
      word: "SEDIH",
      startFrame: timeline.sad.revealFrame,
      endFrame: timeline.sad.endFrame,
      accentColor: PALETTE.accents.powderBlue,
    };
  } else if (
    frame >= timeline.calm.calmRevealFrame &&
    frame < timeline.calm.endFrame
  ) {
    activeBadge = {
      word: "TENANG",
      startFrame: timeline.calm.calmRevealFrame,
      endFrame: timeline.calm.endFrame,
      accentColor: PALETTE.accents.mintGreen,
    };
  }

  // 2. Balon tampil dari Intro (balloonAppearFrame) hingga awal Segmen 5 (calm.startFrame)
  const showBalloon =
    frame >= timeline.intro.balloonAppearFrame &&
    frame < timeline.calm.startFrame + 18;

  const balloonEnter = showBalloon
    ? spring({
        frame: frame - timeline.intro.balloonAppearFrame,
        fps,
        config: { damping: 20, stiffness: 100 },
      })
    : 0;

  const balloonExit =
    frame >= timeline.calm.startFrame
      ? interpolate(
          frame,
          [timeline.calm.startFrame, timeline.calm.startFrame + 18],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 1;

  const isPopped = frame >= timeline.surprised.balloonPopFrame;

  // Selama ep5_08 ("balonnya memantul makin tinggi..."), balon perlahan naik +100px
  const extraLift =
    !isPopped && frame >= timeline.surprised.startFrame
      ? interpolate(
          frame,
          [timeline.surprised.startFrame, timeline.surprised.balloonPopFrame],
          [0, 96],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 0;

  const balloonFloat = isPopped
    ? { translateX: 0, translateY: 0, rotateDeg: 0 }
    : calculateBalloonFloat(frame, fps, extraLift);

  // Setelah meletus di Segmen 3->4, serpihan balon perlahan turun tenang di tengah
  const poppedDropY = isPopped
    ? interpolate(
        frame,
        [
          timeline.surprised.balloonPopFrame,
          timeline.surprised.balloonPopFrame + 14,
          timeline.sad.startFrame,
          timeline.sad.startFrame + 24,
        ],
        [-90, -40, -40, 48],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;

  const poppedScale = isPopped
    ? spring({
        frame: frame - timeline.surprised.balloonPopFrame,
        fps,
        config: { damping: 16, stiffness: 130 },
      })
    : 1;

  // SoundWaveCue singkat saat balon meletus ("Pop!")
  const showPopCue =
    frame >= timeline.surprised.balloonPopFrame &&
    frame < timeline.surprised.balloonPopFrame + 48;

  // 3. Lingkaran Panduan Napas (tampil selama ep5_17 + 2 siklus penuh 300 frame!)
  const showBreathingGuide =
    frame >= timeline.calm.guideLine.startFrame &&
    frame < timeline.calm.breathingEnd + 16;

  // 4. Gelembung Sabun (muncul saat calm.bubblesStartFrame hingga akhir Segmen 5)
  const showBubbles =
    frame >= timeline.calm.bubblesStartFrame && frame < timeline.calm.endFrame;
  const bubblesMotion = calculateSoapBubblesRise(
    frame,
    timeline.calm.bubblesStartFrame,
    fps,
  );
  const bubblesFadeOut = interpolate(
    frame,
    [timeline.calm.endFrame - 16, timeline.calm.endFrame],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <>
      {/* WordBadge emosi besar di atas SAFE_AREA */}
      {activeBadge && (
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
            word={activeBadge.word}
            localFrame={frame - activeBadge.startFrame}
            durationInFrames={activeBadge.endFrame - activeBadge.startFrame}
            accentColor={activeBadge.accentColor}
          />
        </div>
      )}

      {/* SoundWaveCue lembut di atas balon tepat saat meletus */}
      {showPopCue && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 88,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 7,
          }}
        >
          <SoundWaveCue
            localFrame={frame - timeline.surprised.balloonPopFrame}
            durationInFrames={48}
            accentColor={PALETTE.accents.coralRose}
            width={210}
            height={96}
          />
        </div>
      )}

      {/* Balon pastel (intact -> popped) di tengah panggung */}
      {showBalloon && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 245,
            display: "flex",
            justifyContent: "center",
            zIndex: 4,
            opacity: balloonEnter * balloonExit,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              transform: `translate(${balloonFloat.translateX}px, ${balloonFloat.translateY + poppedDropY}px) rotate(${balloonFloat.rotateDeg}deg) scale(${
                isPopped
                  ? interpolate(poppedScale, [0, 1], [0.75, 1])
                  : interpolate(balloonEnter, [0, 1], [0.75, 1])
              })`,
            }}
          >
            <Balloon
              state={isPopped ? "popped" : "intact"}
              width={240}
              height={312}
            />
          </div>
        </div>
      )}

      {/* Lingkaran Panduan Tarik Napas 2 Siklus Penuh di tengah layar */}
      {showBreathingGuide && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 170,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 6,
          }}
        >
          <BreathingGuideCircle
            localFrame={Math.max(0, frame - timeline.calm.breathingStart)}
            durationInFrames={
              timeline.calm.breathingEnd - timeline.calm.breathingStart + 16
            }
            cycleFrames={Math.round((BREATH_FULL_CYCLE_FRAMES * fps) / 30)}
          />
        </div>
      )}

      {/* Gelembung Sabun melayang naik pelan di tengah (Segmen 5 akhir) */}
      {showBubbles && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 210,
            display: "flex",
            justifyContent: "center",
            gap: 44,
            zIndex: 6,
            opacity: bubblesMotion.opacity * bubblesFadeOut,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              transform: `translate(${bubblesMotion.translateX}px, ${bubblesMotion.translateY}px) scale(${bubblesMotion.scale})`,
            }}
          >
            <SoapBubbles width={320} height={320} />
          </div>
          <div
            style={{
              transform: `translate(${-bubblesMotion.translateX * 0.7}px, ${bubblesMotion.translateY * 0.85 - 24}px) scale(${bubblesMotion.scale * 0.78})`,
            }}
          >
            <SoapBubbles width={260} height={260} />
          </div>
        </div>
      )}
    </>
  );
};

/**
 * Segmen 6: Tinjauan Cepat 4 EmotionCard (Senang, Kaget, Sedih, Tenang)
 * & Tebakan Terakhir ("mana wajah Bobo yang sedang senang?" -> Jawaban: Senang).
 */
const ReviewAndQuizStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep5Timeline;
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

  const cards: ReadonlyArray<{
    id: "senang" | "kaget" | "sedih" | "tenang";
    expression: BoboExpression;
    label: string;
    accent: string;
    fill: string;
  }> = [
    {
      id: "senang",
      expression: "laughing",
      label: "Senang",
      accent: PALETTE.accents.butterYellow,
      fill: PALETTE.environment.sunlightButter,
    },
    {
      id: "kaget",
      expression: "surprised",
      label: "Kaget",
      accent: PALETTE.accents.peachApricot,
      fill: PALETTE.accents.blushPink,
    },
    {
      id: "sedih",
      expression: "sad",
      label: "Sedih",
      accent: PALETTE.accents.powderBlue,
      fill: PALETTE.environment.skyHorizon,
    },
    {
      id: "tenang",
      expression: "happy",
      label: "Tenang",
      accent: PALETTE.accents.mintGreen,
      fill: PALETTE.environment.meadowGreen,
    },
  ];

  // Sorotan bergilir saat ep5_20 ("Ada senang, kaget, sedih, dan tenang.")
  let recapFocusIdx = -1;
  const recapDur = review.recapLine.durationInFrames;
  const recapLocal = frame - review.recapLine.startFrame;
  if (recapLocal >= recapDur * 0.42 && recapLocal < recapDur) {
    const progress = (recapLocal - recapDur * 0.42) / (recapDur * 0.58);
    recapFocusIdx = Math.min(3, Math.max(0, Math.floor(progress * 4)));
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
            zIndex: 8,
          }}
        >
          <WordBadge
            word="SENANG"
            localFrame={frame - review.answerRevealFrame}
            durationInFrames={review.endFrame - review.answerRevealFrame}
            accentColor={PALETTE.accents.butterYellow}
          />
        </div>
      )}

      {/* Grid 2x2 empat EmotionCard di tengah panggung (aman di dalam SAFE_AREA) */}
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
            gridTemplateColumns: "repeat(2, 286px)",
            gap: 28,
          }}
        >
          {cards.map((card, idx) => {
            const isCorrectWinner = isAnswered && card.id === "senang";
            const isRecapFocus = !isAnswered && recapFocusIdx === idx;
            const isDimmed = isAnswered && card.id !== "senang";

            // Petunjuk GentleWiggle lembut di paruh kedua jeda kuis untuk kartu Senang
            const showQuizHint =
              isGuessing &&
              card.id === "senang" &&
              frame >= review.guessStart + Math.round(fps * 1.4);

            const scale = isCorrectWinner
              ? interpolate(answerSpring, [0, 1], [1, 1.06])
              : isRecapFocus
                ? 1.04
                : 1;

            return (
              <GentleWiggle
                key={card.id}
                active={showQuizHint}
                localFrame={frame - (review.guessStart + Math.round(fps * 1.4))}
                durationInFrames={
                  review.guessEnd - (review.guessStart + Math.round(fps * 1.4))
                }
                auraColor={card.fill}
                auraSize={300}
              >
                <EmotionCard
                  expression={card.expression}
                  label={card.label}
                  accentColor={card.accent}
                  highlightFill={card.fill}
                  highlighted={isCorrectWinner || isRecapFocus}
                  dimmed={isDimmed}
                  scale={scale}
                />
              </GentleWiggle>
            );
          })}
        </div>
      </div>
    </>
  );
};

/**
 * Episode 5: Kenapa Bobo Sedih? (Mengenal Emosi)
 * Format YouTube 16:9 (1920x1080, 30 fps), gaya pastel low-stimulation ramah balita.
 * Props dasar HostMila & SidekickBobo tidak diubah; postur merunduk saat sedih
 * dan gerak mengembang-mengempis napas diterapkan lewat wrapper transformasi.
 */
export const Episode5: React.FC<Episode5Props> = ({
  manifest = null,
  enableMissingAudioFallback = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timeline = useMemo(
    () => buildEp5Timeline(manifest, fps),
    [manifest, fps],
  );

  // Auto-blink deterministik independen untuk Mila & Bobo
  const milaBlinking = useAutoBlink(17);
  const boboBlinking = useAutoBlink(63);

  const milaMouthState = getSpeakingMouthState(
    frame,
    timeline.speechWindows,
    fps,
  );
  const milaState = getMilaState(frame, timeline);
  const boboState = getBoboState(frame, timeline);

  // Gerakan bernapas halus default
  const milaBreathY = Math.sin((frame / fps) * Math.PI * 0.9) * 2.5;
  const boboBreathY = Math.sin(((frame + 19) / fps) * Math.PI * 0.95) * 2.5;

  // Wrapper transformasi Bobo (tanpa ubah props SidekickBobo):
  // 1. Postur merunduk lembut saat Sedih (Segmen 4 hingga awal latihan napas)
  const slump = calculateSlumpTransform(
    frame,
    timeline.sad.startFrame,
    timeline.calm.breathingStart + Math.round(fps * 3),
    fps,
  );

  // 2. Skala mengembang-mengempis halus (1.0 -> 1.05) sinkron dengan BreathingGuideCircle
  const isBreathingActive =
    frame >= timeline.calm.breathingStart && frame < timeline.calm.breathingEnd;
  const breathPhase = isBreathingActive
    ? calculateBreathingPhase(
        frame - timeline.calm.breathingStart,
        Math.round((BREATH_FULL_CYCLE_FRAMES * fps) / 30),
      )
    : null;
  const boboBreatheScale = breathPhase ? breathPhase.breatheScale : 1;

  // Aura GentleWiggle halus di sekitar Bobo selama jeda tebak Emosi 1, 2, 3
  const boboGuessWindow =
    frame >= timeline.happy.guessStart && frame < timeline.happy.guessEnd
      ? {
          start: timeline.happy.guessStart,
          end: timeline.happy.guessEnd,
          aura: PALETTE.environment.sunlightButter,
        }
      : frame >= timeline.surprised.guessStart &&
          frame < timeline.surprised.guessEnd
        ? {
            start: timeline.surprised.guessStart,
            end: timeline.surprised.guessEnd,
            aura: PALETTE.accents.blushPink,
          }
        : frame >= timeline.sad.guessStart && frame < timeline.sad.guessEnd
          ? {
              start: timeline.sad.guessStart,
              end: timeline.sad.guessEnd,
              aura: PALETTE.environment.skyBlue,
            }
          : null;

  // Di Segmen 7 (Outro), Mila & Bobo meluncur akrab ke tengah ruang bermain
  const outroMove =
    frame >= timeline.outro.startFrame
      ? spring({
          frame: frame - timeline.outro.startFrame,
          fps,
          config: { damping: 24, stiffness: 80, mass: 1.1 },
        })
      : 0;
  const milaShiftX = interpolate(outroMove, [0, 1], [0, 330]);
  const boboLeftX = interpolate(outroMove, [0, 1], [BOBO_HOME_LEFT, 1020]);

  // Progres 4 ikon emosi di EmotionProgressHud
  let completedCount = 0;
  let latestLitAtFrame = 0;
  const hudTriggers = [
    timeline.happy.hudLitFrame,
    timeline.surprised.hudLitFrame,
    timeline.sad.hudLitFrame,
    timeline.calm.hudLitFrame,
  ];
  for (const trig of hudTriggers) {
    if (frame >= trig) {
      completedCount += 1;
      latestLitAtFrame = trig;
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

  // Gelembung sabun halus di latar belakang saat Outro
  const outroBubbles = calculateSoapBubblesRise(
    frame,
    timeline.outro.startFrame,
    fps,
  );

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
    <AbsoluteFill style={{ backgroundColor: PALETTE.neutral.canvasCream }}>
      {/* Lapisan Visual Utama */}
      <AbsoluteFill style={{ opacity: episodeFadeIn * episodeFadeOut }}>
        {/* Latar Ruang Bermain Pastel 1920x1080 */}
        <PlayroomBg />

        {/* EmotionProgressHud (4 ikon emosi di kanan atas, bersih di ruang dinding kosong) */}
        {hudOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.top + 8,
              right: SAFE_AREA.left + 206,
              zIndex: 8,
            }}
          >
            <EmotionProgressHud
              completedCount={completedCount}
              latestLitAtFrame={latestLitAtFrame}
              opacity={hudOpacity}
            />
          </div>
        )}

        {/* Segmen 1–5: Balon, BreathingGuideCircle, SoapBubbles, & WordBadge */}
        <CenterEmotionPropsStage
          frame={frame}
          fps={fps}
          timeline={timeline}
        />

        {/* Segmen 6: Tinjauan 4 EmotionCard & Tebakan Senang */}
        <ReviewAndQuizStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 7: Gelembung lembut di samping & "SAMPAI JUMPA!" */}
        {frame >= timeline.outro.startFrame && (
          <>
            <div
              style={{
                position: "absolute",
                left: SAFE_AREA.left + 50,
                bottom: 240,
                zIndex: 3,
                opacity: outroBubbles.opacity * 0.8,
                transform: `translate(${outroBubbles.translateX * 0.6}px, ${outroBubbles.translateY * 0.5}px)`,
              }}
            >
              <SoapBubbles width={200} height={200} />
            </div>
            <div
              style={{
                position: "absolute",
                right: SAFE_AREA.left + 60,
                bottom: 260,
                zIndex: 3,
                opacity: outroBubbles.opacity * 0.8,
                transform: `translate(${-outroBubbles.translateX * 0.6}px, ${outroBubbles.translateY * 0.45}px)`,
              }}
            >
              <SoapBubbles width={190} height={190} />
            </div>
          </>
        )}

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
            width={388}
            height={457}
          />
        </div>

        {/* SidekickBobo di kanan bawah dengan wrapper transformasi slump sedih & skala napas */}
        <div
          style={{
            position: "absolute",
            left: boboLeftX,
            bottom: 122,
            zIndex: 5,
            transform: `translateY(${boboBreathY + slump.translateY}px) rotate(${slump.rotateDeg}deg) scale(${boboBreatheScale}, ${slump.scaleY * boboBreatheScale})`,
            transformOrigin: "center 86%",
          }}
        >
          <GentleWiggle
            active={Boolean(boboGuessWindow)}
            localFrame={boboGuessWindow ? frame - boboGuessWindow.start : 0}
            durationInFrames={
              boboGuessWindow
                ? boboGuessWindow.end - boboGuessWindow.start
                : 90
            }
            auraColor={
              boboGuessWindow?.aura ?? PALETTE.environment.sunlightButter
            }
            auraSize={320}
          >
            <SidekickBobo
              expression={boboState.expression}
              isBlinking={boboBlinking}
              bodyPose={boboState.bodyPose}
              width={BOBO_WIDTH}
              height={BOBO_HEIGHT}
            />
          </GentleWiggle>
        </div>
      </AbsoluteFill>

      {/* =================================================================== */}
      {/* LAPISAN AUDIO (BGM CROSSFADE, 24 TTS MILA, DAN SFX RAMAH BALITA)    */}
      {/* =================================================================== */}

      {/* BGM Utama (Segmen 1–6, loop, fade-in 1 dtk, crossfade keluar 2 dtk) */}
      <Sequence durationInFrames={mainBgmDuration} name="BGM: Playful Soft">
        <SafeAudio
          src={EP5_AUDIO.bgm.playfulSoft}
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
          src={EP5_AUDIO.bgm.calmOutro}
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

      {/* Seluruh SFX (Balon Pop Lembut, Bobo Aww, Bobo Hmm, Sparkle, Gelembung Sabun) */}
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
