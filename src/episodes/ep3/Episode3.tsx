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
import {
  BeachBall,
  PlushElephant,
  RubberDuck,
  ToyBox,
  ToyCar,
} from "../../assets/objects";
import {
  GentleWiggle,
  SafeAudio,
  TidyProgressHud,
  WordBadge,
  calculateRejectBounce,
  calculateSortArcIntoBox,
  calculateTooWidePeek,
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
  EP3_AUDIO,
  buildEp3Timeline,
  type Ep3Timeline,
  type Ep3ToyId,
  type ToySortRoundTimeline,
} from "./ep3-timeline";

export type Episode3Props = {
  manifest?: AudioManifest | null;
  enableMissingAudioFallback?: boolean;
};

/**
 * Kontras ukuran visual mainan BESAR (~2x lipat) vs mainan KECIL agar sangat
 * mudah dibedakan oleh anak usia < 4 tahun.
 */
const TOY_VISUAL_SPEC: Record<
  Ep3ToyId,
  {
    label: string;
    sizeCategory: "large" | "small";
    width: number;
    height: number;
    render: (scale?: number) => React.ReactNode;
  }
> = {
  plushElephant: {
    label: "Gajah",
    sizeCategory: "large",
    width: 310,
    height: 286,
    render: (s = 1) => (
      <PlushElephant
        width={Math.round(310 * s)}
        height={Math.round(286 * s)}
      />
    ),
  },
  beachBall: {
    label: "Bola Pantai",
    sizeCategory: "large",
    width: 268,
    height: 268,
    render: (s = 1) => (
      <BeachBall width={Math.round(268 * s)} height={Math.round(268 * s)} />
    ),
  },
  toyCar: {
    label: "Mobil",
    sizeCategory: "small",
    width: 168,
    height: 123,
    render: (s = 1) => (
      <ToyCar width={Math.round(168 * s)} height={Math.round(123 * s)} />
    ),
  },
  rubberDuck: {
    label: "Bebek",
    sizeCategory: "small",
    width: 142,
    height: 136,
    render: (s = 1) => (
      <RubberDuck width={Math.round(142 * s)} height={Math.round(136 * s)} />
    ),
  },
};

// Titik jangkar panggung (1920x1080, aman di dalam SAFE_AREA 10%)
const LARGE_BOX_CENTER_X = 795;
const SMALL_BOX_CENTER_X = 1190;
const BOX_BOTTOM = 134;

const TOY_STAGE_CENTER: Point2D = { x: 992, y: 458 };
const SMALL_BOX_BUMP_POINT: Point2D = { x: SMALL_BOX_CENTER_X, y: 740 };
const LARGE_BOX_RIM_POINT: Point2D = { x: LARGE_BOX_CENTER_X + 20, y: 650 };
const LARGE_BOX_ENTRY_POINT: Point2D = { x: LARGE_BOX_CENTER_X, y: 760 };
const SMALL_BOX_ENTRY_POINT: Point2D = { x: SMALL_BOX_CENTER_X, y: 830 };

const BOBO_HOME_LEFT = 1416;
const BOBO_WIDTH = 296;
const BOBO_HEIGHT = 304;

function getActiveRound(
  frame: number,
  timeline: Ep3Timeline,
): ToySortRoundTimeline | null {
  for (const round of timeline.rounds) {
    if (frame >= round.startFrame && frame < round.endFrame) {
      return round;
    }
  }
  return null;
}

function getMilaState(
  frame: number,
  timeline: Ep3Timeline,
): { expression: MilaExpression; handPose: MilaHandPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.boxesAppearFrame) {
      return { expression: "surprised", handPose: "wave" };
    }
    return { expression: "happy", handPose: "point" };
  }

  // Segmen 2–5: Putaran Sortir
  const round = getActiveRound(frame, timeline);
  if (round) {
    if (frame < round.wrongActionLine.startFrame) {
      return { expression: "happy", handPose: "point" };
    }
    if (frame < round.guessEnd) {
      return { expression: "curious", handPose: "idle" };
    }
    if (frame < round.starLitFrame) {
      return { expression: "proud", handPose: "point" };
    }
    return { expression: "happy", handPose: "wave" };
  }

  // Segmen 6: Tinjauan & Kuis Gajah vs Bebek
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
  timeline: Ep3Timeline,
): { expression: BoboExpression; bodyPose: BoboBodyPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.boxesAppearFrame) {
      return { expression: "surprised", bodyPose: "idle" };
    }
    return { expression: "happy", bodyPose: "clap" };
  }

  // Segmen 2–5: Putaran Sortir
  const round = getActiveRound(frame, timeline);
  if (round) {
    if (frame < round.wrongMotionStart) {
      return { expression: "happy", bodyPose: "idle" };
    }
    if (frame < round.wrongMotionEnd) {
      return round.wrongMotion === "rejectBounce"
        ? { expression: "surprised", bodyPose: "peek" }
        : { expression: "curious", bodyPose: "peek" };
    }
    if (frame < round.sortStartFrame) {
      return { expression: "curious", bodyPose: "idle" };
    }
    if (frame < round.starLitFrame) {
      return { expression: "laughing", bodyPose: "clap" };
    }
    if (
      round.celebrationPose === "jump" &&
      frame < round.celebrationLine.endFrame
    ) {
      const hopPhase = Math.floor((frame - round.starLitFrame) / 26) % 2;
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
 * Menghitung posisi X dan kemiringan lembut Bobo saat mendorong mainan besar
 * ke kotak kecil atau mengintip mainan kecil di kotak besar.
 */
function getBoboMovement(
  frame: number,
  fps: number,
  timeline: Ep3Timeline,
): { leftX: number; tiltDeg: number } {
  // Segmen 7 Outro: Bobo meluncur akrab ke tengah ruang bermain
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
  if (!round || frame < round.wrongMotionStart) {
    return { leftX: BOBO_HOME_LEFT, tiltDeg: 0 };
  }

  // Target posisi Bobo: di samping kotak kecil saat rejectBounce, atau di celah dekat kotak besar saat tooWidePeek
  const actionTargetX =
    round.wrongMotion === "rejectBounce" ? 1270 : 950;

  const returnStart = Math.max(
    round.wrongMotionStart + 36,
    round.guessStart - 22,
  );

  const moveIn = spring({
    frame: frame - round.wrongMotionStart,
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
  const leftX = interpolate(blend, [0, 1], [BOBO_HOME_LEFT, actionTargetX]);

  // Geleng lembut penuh rasa bingung tepat saat momen bonk/intip
  const midAction =
    round.wrongMotionStart +
    Math.round((round.wrongMotionEnd - round.wrongMotionStart) * 0.45);
  let tiltDeg = 0;
  if (frame >= midAction && frame < midAction + 36) {
    const local = frame - midAction;
    const env = interpolate(local, [0, 6, 28, 36], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    tiltDeg = Math.sin((local / fps) * Math.PI * 4.5) * 5.5 * env;
  }

  return { leftX, tiltDeg };
}

/**
 * Segmen 1 (awal ep3_01): 4 mainan berserakan lucu di ruang bermain sebelum kotak muncul.
 */
const IntroMessyToys: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep3Timeline;
}> = ({ frame, fps, timeline }) => {
  if (frame >= timeline.intro.boxesAppearFrame + 18) {
    return null;
  }

  const enter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const fadeOut = interpolate(
    frame,
    [timeline.intro.boxesAppearFrame - 6, timeline.intro.boxesAppearFrame + 14],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div style={{ opacity: enter * fadeOut }}>
      <div
        style={{
          position: "absolute",
          left: 650,
          bottom: 145,
          transform: "rotate(-6deg)",
        }}
      >
        {TOY_VISUAL_SPEC.plushElephant.render(0.84)}
      </div>
      <div
        style={{
          position: "absolute",
          left: 930,
          bottom: 132,
          transform: "rotate(5deg)",
        }}
      >
        {TOY_VISUAL_SPEC.toyCar.render(0.95)}
      </div>
      <div
        style={{
          position: "absolute",
          left: 1085,
          bottom: 162,
          transform: "rotate(-4deg)",
        }}
      >
        {TOY_VISUAL_SPEC.beachBall.render(0.8)}
      </div>
      <div
        style={{
          position: "absolute",
          left: 840,
          bottom: 248,
          transform: "rotate(-8deg)",
        }}
      >
        {TOY_VISUAL_SPEC.rubberDuck.render(0.95)}
      </div>
    </div>
  );
};

/**
 * Dua Kotak Mainan (Besar di tengah-kiri, Kecil di tengah-kanan) tampil dari
 * Intro (boxesAppearFrame) hingga akhir Putaran 4 — dengan kontras ~2x lipat
 * serta GentleWiggle halus pada kotak target selama jeda interaktif 3 detik.
 */
const TwoToyBoxesStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep3Timeline;
}> = ({ frame, fps, timeline }) => {
  if (
    frame < timeline.intro.boxesAppearFrame ||
    frame >= timeline.review.startFrame
  ) {
    return null;
  }

  const enter = spring({
    frame: frame - timeline.intro.boxesAppearFrame,
    fps,
    config: { damping: 20, stiffness: 105, mass: 1 },
  });

  const activeRound = getActiveRound(frame, timeline);
  const isGuessing = Boolean(
    activeRound &&
      frame >= activeRound.guessStart &&
      frame < activeRound.guessEnd,
  );

  const wiggleLarge = Boolean(isGuessing && activeRound?.targetBox === "large");
  const wiggleSmall = Boolean(isGuessing && activeRound?.targetBox === "small");

  // Sedikit efek terima (squash/pop halus) saat mainan masuk ke kotak target
  const receivePop = (boxSize: "large" | "small") => {
    if (
      !activeRound ||
      activeRound.targetBox !== boxSize ||
      frame < activeRound.sortEndFrame - 12
    ) {
      return 1;
    }
    const local = frame - (activeRound.sortEndFrame - 12);
    if (local > 24) return 1;
    return 1 + Math.sin((local / 24) * Math.PI) * 0.06;
  };

  return (
    <>
      {/* Kotak BESAR di tengah-kiri (~2x lebih besar dari Kotak Kecil) */}
      <div
        style={{
          position: "absolute",
          left: LARGE_BOX_CENTER_X - 180,
          width: 360,
          bottom: BOX_BOTTOM,
          zIndex: 4,
          display: "flex",
          justifyContent: "center",
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px) scale(${interpolate(enter, [0, 1], [0.82, 1]) * receivePop("large")})`,
          transformOrigin: "center bottom",
        }}
      >
        <GentleWiggle
          active={wiggleLarge}
          localFrame={activeRound ? frame - activeRound.guessStart : 0}
          durationInFrames={
            activeRound ? activeRound.guessEnd - activeRound.guessStart : 90
          }
          auraColor={PALETTE.environment.skyBlue}
          auraSize={320}
        >
          <ToyBox size="large" width={360} height={282} />
        </GentleWiggle>
      </div>

      {/* Kotak KECIL di tengah-kanan */}
      <div
        style={{
          position: "absolute",
          left: SMALL_BOX_CENTER_X - 130,
          width: 260,
          bottom: BOX_BOTTOM,
          zIndex: 4,
          display: "flex",
          justifyContent: "center",
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px) scale(${interpolate(enter, [0, 1], [0.82, 1]) * receivePop("small")})`,
          transformOrigin: "center bottom",
        }}
      >
        <GentleWiggle
          active={wiggleSmall}
          localFrame={activeRound ? frame - activeRound.guessStart : 0}
          durationInFrames={
            activeRound ? activeRound.guessEnd - activeRound.guessStart : 90
          }
          auraColor={PALETTE.environment.sunlightButter}
          auraSize={210}
        >
          <ToyBox size="small" width={260} height={204} />
        </GentleWiggle>
      </div>
    </>
  );
};

/**
 * Mainan aktif di tiap Putaran 1–4 + WordBadge ("BESAR" / "KECIL"):
 * Menggunakan ToySortMotion (`rejectBounce`, `tooWidePeek`, `sortArcIntoBox`).
 */
const ActiveToyStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep3Timeline;
}> = ({ frame, fps, timeline }) => {
  const round = getActiveRound(frame, timeline);
  if (!round) {
    return null;
  }

  const toySpec = TOY_VISUAL_SPEC[round.toy];
  const enter = spring({
    frame: Math.max(0, frame - round.toyAppearFrame),
    fps,
    config: { damping: 19, stiffness: 105, mass: 0.95 },
  });

  // Hitung transformasi gerak berdasarkan fase putaran
  let x = TOY_STAGE_CENTER.x;
  let y = TOY_STAGE_CENTER.y + Math.sin((frame / fps) * Math.PI * 1.4) * 5;
  let scaleX = interpolate(enter, [0, 1], [0.72, 1]);
  let scaleY = interpolate(enter, [0, 1], [0.72, 1]);
  let rotation = 0;
  let opacity = enter;
  let zIndex = 6;

  if (frame >= round.wrongMotionStart && frame < round.wrongMotionEnd) {
    const local = frame - round.wrongMotionStart;
    const dur = round.wrongMotionEnd - round.wrongMotionStart;
    const tf =
      round.wrongMotion === "rejectBounce"
        ? calculateRejectBounce({
            localFrame: local,
            durationInFrames: dur,
            center: TOY_STAGE_CENTER,
            smallBox: SMALL_BOX_BUMP_POINT,
          })
        : calculateTooWidePeek({
            localFrame: local,
            durationInFrames: dur,
            center: TOY_STAGE_CENTER,
            largeBoxRim: LARGE_BOX_RIM_POINT,
          });
    x = tf.x;
    y = tf.y;
    scaleX = tf.scaleX;
    scaleY = tf.scaleY;
    rotation = tf.rotation;
    opacity = tf.opacity;
  } else if (frame >= round.sortStartFrame) {
    const local = frame - round.sortStartFrame;
    const dur = round.sortEndFrame - round.sortStartFrame;
    const targetPt =
      round.targetBox === "large"
        ? LARGE_BOX_ENTRY_POINT
        : SMALL_BOX_ENTRY_POINT;
    const tf = calculateSortArcIntoBox({
      localFrame: local,
      durationInFrames: dur,
      center: TOY_STAGE_CENTER,
      targetBox: targetPt,
      arcHeight: 110,
    });
    x = tf.x;
    y = tf.y;
    scaleX = tf.scaleX;
    scaleY = tf.scaleY;
    rotation = tf.rotation;
    opacity = tf.opacity;
    if (local / Math.max(1, dur) > 0.65) {
      zIndex = 3; // Masuk rapi ke balik bibir depan kotak
    }
  }

  const showWordBadge = frame >= round.sortStartFrame;

  return (
    <>
      {/* WordBadge "BESAR" atau "KECIL" di atas panggung dalam SAFE_AREA 10% */}
      {showWordBadge && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 18,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 7,
          }}
        >
          <WordBadge
            word={round.badgeWord}
            localFrame={frame - round.sortStartFrame}
            durationInFrames={round.endFrame - round.sortStartFrame}
            accentColor={
              round.targetBox === "large"
                ? PALETTE.accents.powderBlue
                : PALETTE.accents.butterYellow
            }
          />
        </div>
      )}

      {/* Mainan aktif dengan transformasi gerak lembut */}
      {opacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: x - toySpec.width / 2,
            top: y - toySpec.height / 2,
            width: toySpec.width,
            height: toySpec.height,
            zIndex,
            opacity,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${scaleX}, ${scaleY}) rotate(${rotation}deg)`,
            transformOrigin: "center center",
            pointerEvents: "none",
          }}
        >
          {toySpec.render(1)}
        </div>
      )}
    </>
  );
};

/**
 * Segmen 6: Tinjauan Cepat (Besar: Gajah & Bola vs Kecil: Mobil & Bebek)
 * lalu Tebakan Terakhir perbandingan langsung Gajah vs Bebek (jawaban: Gajah / BESAR).
 */
const ReviewAndQuizStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep3Timeline;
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

  // Fase 6A: Tinjauan 2 kelompok (selama ep3_20)
  const isRecapPhase = frame < review.quizPromptLine.startFrame;

  if (isRecapPhase) {
    const local = frame - review.recapLine.startFrame;
    const dur = review.recapLine.durationInFrames;
    const focusLarge = local >= dur * 0.28 && local < dur * 0.64;
    const focusSmall = local >= dur * 0.64;

    return (
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.top + 170,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 28,
          opacity: enter * exitOpacity,
          transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
        }}
      >
        {/* Kartu grup BESAR */}
        <div
          style={{
            width: 340,
            height: 330,
            backgroundColor: PALETTE.neutral.cloudWhite,
            border: `${focusLarge ? 5 : 3}px solid ${
              focusLarge ? STROKE.color : PALETTE.neutral.warmSand
            }`,
            boxShadow: focusLarge
              ? `0 8px 0 ${PALETTE.accents.powderBlue}`
              : "none",
            borderRadius: 28,
            padding: 18,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            transform: `scale(${focusLarge ? 1.05 : 1})`,
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: 6,
            }}
          >
            {TOY_VISUAL_SPEC.plushElephant.render(0.58)}
            {TOY_VISUAL_SPEC.beachBall.render(0.52)}
          </div>
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 34,
              fontWeight: TYPOGRAPHY.weights.bold,
              color: PALETTE.neutral.outlineInk,
            }}
          >
            BESAR
          </div>
        </div>

        {/* Kartu grup KECIL */}
        <div
          style={{
            width: 340,
            height: 330,
            backgroundColor: PALETTE.neutral.cloudWhite,
            border: `${focusSmall ? 5 : 3}px solid ${
              focusSmall ? STROKE.color : PALETTE.neutral.warmSand
            }`,
            boxShadow: focusSmall
              ? `0 8px 0 ${PALETTE.accents.butterYellow}`
              : "none",
            borderRadius: 28,
            padding: 18,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            transform: `scale(${focusSmall ? 1.05 : 1})`,
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: 18,
              paddingBottom: 16,
            }}
          >
            {TOY_VISUAL_SPEC.toyCar.render(0.75)}
            {TOY_VISUAL_SPEC.rubberDuck.render(0.75)}
          </div>
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 34,
              fontWeight: TYPOGRAPHY.weights.bold,
              color: PALETTE.neutral.outlineInk,
            }}
          >
            KECIL
          </div>
        </div>
      </div>
    );
  }

  // Fase 6B: Tebakan Terakhir — Perbandingan langsung Gajah (BESAR) vs Bebek (KECIL)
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
  const showHintWiggle =
    isGuessing && frame >= review.guessStart + Math.round(fps * 1.4);

  return (
    <>
      {isAnswered && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 18,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 7,
          }}
        >
          <WordBadge
            word="BESAR"
            localFrame={frame - review.answerRevealFrame}
            durationInFrames={review.endFrame - review.answerRevealFrame}
            accentColor={PALETTE.accents.powderBlue}
          />
        </div>
      )}

      {/* Perbandingan langsung Gajah (besar) vs Bebek (kecil) pada lantai yang sama */}
      <div
        style={{
          position: "absolute",
          bottom: 148,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 110,
          opacity: quizEnter * exitOpacity,
          transform: `translateY(${interpolate(quizEnter, [0, 1], [24, 0])}px)`,
        }}
      >
        {/* Boneka Gajah (BESAR - Jawaban Benar) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${
              isAnswered ? interpolate(answerSpring, [0, 1], [1, 1.09]) : 1
            })`,
            transformOrigin: "center bottom",
          }}
        >
          <GentleWiggle
            active={showHintWiggle}
            localFrame={frame - (review.guessStart + Math.round(fps * 1.4))}
            durationInFrames={
              review.guessEnd - (review.guessStart + Math.round(fps * 1.4))
            }
            auraColor={PALETTE.environment.skyBlue}
            auraSize={340}
          >
            {TOY_VISUAL_SPEC.plushElephant.render(1.06)}
          </GentleWiggle>
        </div>

        {/* Bebek Karet (KECIL) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: isAnswered ? 0.45 : 1,
            marginBottom: 8,
          }}
        >
          {TOY_VISUAL_SPEC.rubberDuck.render(1)}
        </div>
      </div>
    </>
  );
};

/**
 * Segmen 7 (Outro): Ruang bermain bersih & rapi dengan 2 kotak mainan rapi + "SAMPAI JUMPA!".
 */
const OutroStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep3Timeline;
}> = ({ frame, fps, timeline }) => {
  if (frame < timeline.outro.startFrame) {
    return null;
  }

  const enter = spring({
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

      {/* Dua kotak rapi di sisi belakang kiri & kanan panggung (ruang bermain kini bersih!) */}
      <div
        style={{
          position: "absolute",
          left: SAFE_AREA.left + 40,
          bottom: 146,
          opacity: enter * 0.9,
          zIndex: 2,
        }}
      >
        <ToyBox size="large" width={235} height={184} />
      </div>
      <div
        style={{
          position: "absolute",
          right: SAFE_AREA.left + 44,
          bottom: 146,
          opacity: enter * 0.9,
          zIndex: 2,
        }}
      >
        <ToyBox size="small" width={190} height={149} />
      </div>
    </>
  );
};

/**
 * Episode 3: Ayo Bereskan Mainan! (Besar & Kecil)
 * Format YouTube 16:9 (1920x1080, 30 fps), gaya pastel low-stimulation ramah balita.
 */
export const Episode3: React.FC<Episode3Props> = ({
  manifest = null,
  enableMissingAudioFallback = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timeline = useMemo(
    () => buildEp3Timeline(manifest, fps),
    [manifest, fps],
  );

  // Auto-blink deterministik independen untuk Mila & Bobo
  const milaBlinking = useAutoBlink(23);
  const boboBlinking = useAutoBlink(71);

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
  const boboBreathY = Math.sin(((frame + 18) / fps) * Math.PI * 0.95) * 2.5;

  // Di Segmen 7 (Outro), Mila meluncur halus mendekati tengah ruang bermain
  const outroMove =
    frame >= timeline.outro.startFrame
      ? spring({
          frame: frame - timeline.outro.startFrame,
          fps,
          config: { damping: 24, stiffness: 80, mass: 1.1 },
        })
      : 0;
  const milaShiftX = interpolate(outroMove, [0, 1], [0, 340]);

  // Hitung progres bintang di TidyProgressHud
  let completedCount = 0;
  let latestLitAtFrame = 0;
  for (const r of timeline.rounds) {
    if (frame >= r.starLitFrame) {
      completedCount += 1;
      latestLitAtFrame = r.starLitFrame;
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

  // Fade-in & fade-out episode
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

  // Durasi BGM dengan crossfade 2 detik di Segmen 7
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

        {/* TidyProgressHud: 4 bintang di kanan atas (dalam SAFE_AREA 10%, bersih di sebelah kiri bingkai awan) */}
        {hudOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.top + 8,
              right: SAFE_AREA.left + 206,
              zIndex: 8,
            }}
          >
            <TidyProgressHud
              completedCount={completedCount}
              latestLitAtFrame={latestLitAtFrame}
              opacity={hudOpacity}
            />
          </div>
        )}

        {/* Segmen 1 (awal): Mainan berserakan sebelum kotak muncul */}
        <IntroMessyToys frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 1–5: Dua kotak mainan (Besar di tengah-kiri, Kecil di tengah-kanan) */}
        <TwoToyBoxesStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 2–5: Mainan fokus aktif + ToySortMotion + WordBadge */}
        <ActiveToyStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 6: Tinjauan Cepat & Tebakan Gajah vs Bebek */}
        <ReviewAndQuizStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 7: Outro ruang bermain rapi + "SAMPAI JUMPA!" */}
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
            width={388}
            height={457}
          />
        </div>

        {/* SidekickBobo di sisi kanan (bergeser halus saat mendorong/mengintip) */}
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
          src={EP3_AUDIO.bgm.playfulSoft}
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
          src={EP3_AUDIO.bgm.calmOutro}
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

      {/* Seluruh SFX (Pop, Bonk Lembut, Bobo Hmm, Bobo Boing, Sparkle Correct) */}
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
