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
import { Cat, Cow, Duck, Frog, GiftBox } from "../../assets/objects";
import {
  SafeAudio,
  SoundWaveCue,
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
  EP1_AUDIO,
  buildEp1Timeline,
  type AnimalRoundTimeline,
  type Ep1AnimalId,
  type Ep1Timeline,
} from "./ep1-timeline";

export type Episode1Props = {
  manifest?: AudioManifest | null;
  enableMissingAudioFallback?: boolean;
};

const ANIMAL_META: Record<
  Ep1AnimalId,
  {
    label: string;
    accentColor: string;
    render: (size: number) => React.ReactNode;
  }
> = {
  cat: {
    label: "Kucing",
    accentColor: PALETTE.accents.peachApricot,
    render: (size) => <Cat width={size} height={size} />,
  },
  duck: {
    label: "Bebek",
    accentColor: PALETTE.accents.butterYellow,
    render: (size) => <Duck variant="yellow" width={size} height={size} />,
  },
  cow: {
    label: "Sapi",
    accentColor: PALETTE.accents.blushPink,
    render: (size) => (
      <Cow width={Math.round(size * 1.04)} height={size} />
    ),
  },
  frog: {
    label: "Katak",
    accentColor: PALETTE.accents.mintGreen,
    render: (size) => (
      <Frog width={Math.round(size * 1.08)} height={Math.round(size * 0.96)} />
    ),
  },
};

function getActiveRound(
  frame: number,
  timeline: Ep1Timeline,
): AnimalRoundTimeline | null {
  for (const round of timeline.rounds) {
    if (frame >= round.startFrame && frame < round.endFrame) {
      return round;
    }
  }
  return null;
}

function getMilaState(
  frame: number,
  timeline: Ep1Timeline,
): { expression: MilaExpression; handPose: MilaHandPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.boxAppearFrame) {
      return { expression: "happy", handPose: "wave" };
    }
    return { expression: "happy", handPose: "point" };
  }

  // Segmen 2–5: Putaran Hewan
  const round = getActiveRound(frame, timeline);
  if (round) {
    if (frame < round.promptLine.endFrame) {
      return { expression: "curious", handPose: "point" };
    }
    if (frame < round.guessEnd) {
      return { expression: "curious", handPose: "idle" };
    }
    if (frame < round.boxOpenFrame) {
      return { expression: "happy", handPose: "point" };
    }
    if (frame < round.revealStart) {
      return { expression: "surprised", handPose: "wave" };
    }
    if (frame < round.revealLine.endFrame) {
      return { expression: "proud", handPose: "point" };
    }
    return { expression: "happy", handPose: "wave" };
  }

  // Segmen 6: Tinjauan Cepat & Tebakan Terakhir
  if (frame < timeline.review.endFrame) {
    if (frame < timeline.review.recapLine.endFrame) {
      return { expression: "happy", handPose: "point" };
    }
    if (frame < timeline.review.guessEnd) {
      return { expression: "curious", handPose: "idle" };
    }
    return { expression: "proud", handPose: "wave" };
  }

  // Segmen 7: Outro
  return { expression: "happy", handPose: "wave" };
}

function getBoboState(
  frame: number,
  timeline: Ep1Timeline,
): { expression: BoboExpression; bodyPose: BoboBodyPose } {
  // Segmen 1: Intro
  if (frame < timeline.intro.endFrame) {
    if (frame < timeline.intro.boxAppearFrame) {
      return { expression: "happy", bodyPose: "clap" };
    }
    return { expression: "curious", bodyPose: "peek" };
  }

  // Segmen 2–5: Putaran Hewan
  const round = getActiveRound(frame, timeline);
  if (round) {
    if (frame < round.shakeEnd) {
      return { expression: "surprised", bodyPose: "peek" };
    }
    if (frame < round.guessEnd) {
      return { expression: "curious", bodyPose: "peek" };
    }
    if (frame < round.boxOpenFrame) {
      return { expression: "happy", bodyPose: "peek" };
    }
    if (frame < round.revealStart) {
      return { expression: "laughing", bodyPose: "jump" };
    }
    if (frame < round.revealLine.endFrame + 24) {
      return { expression: "laughing", bodyPose: "clap" };
    }
    if (round.animal === "frog" && frame >= round.celebrationLine.startFrame) {
      // Melompat pelan bersama katak saat ajakan melompat
      const hopPhase = Math.floor((frame - round.celebrationLine.startFrame) / 28) % 2;
      return {
        expression: "laughing",
        bodyPose: hopPhase === 1 ? "jump" : "idle",
      };
    }
    return { expression: "happy", bodyPose: "clap" };
  }

  // Segmen 6: Tinjauan Cepat & Tebakan Terakhir
  if (frame < timeline.review.endFrame) {
    if (frame < timeline.review.recapLine.endFrame) {
      return { expression: "happy", bodyPose: "idle" };
    }
    if (frame < timeline.review.guessEnd) {
      return { expression: "curious", bodyPose: "peek" };
    }
    if (frame < timeline.review.answerRevealFrame + 32) {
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
 * Area tengah panggung selama Segmen 1 (Intro) dan Segmen 2–5 (4 Putaran Hewan):
 * Menampilkan GiftBox (masuk, bergoyang, terbuka), SoundWaveCue saat jeda 3 detik,
 * hewan yang muncul lembut, serta WordBadge 1 kata besar di dalam safe-area 10%.
 */
const CenterBoxAndAnimalStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep1Timeline;
}> = ({ frame, fps, timeline }) => {
  // Sebelum kotak muncul di Intro atau setelah selesai Putaran 4 -> kosongkan area ini
  if (
    frame < timeline.intro.boxAppearFrame ||
    frame >= timeline.review.startFrame
  ) {
    return null;
  }

  const activeRound = getActiveRound(frame, timeline);

  // Animasi kotak muncul pertama kali di Intro (spring damping tinggi = halus & tenang)
  const introBoxEnter = spring({
    frame: frame - timeline.intro.boxAppearFrame,
    fps,
    config: { damping: 20, stiffness: 105, mass: 1 },
  });

  // Apakah kotak terbuka?
  const isBoxOpen = Boolean(activeRound && frame >= activeRound.boxOpenFrame);

  // Animasi kotak baru masuk lembut di awal putaran 2, 3, 4
  const roundBoxEnter =
    activeRound && activeRound.roundIndex > 1
      ? spring({
          frame: frame - activeRound.startFrame,
          fps,
          config: { damping: 20, stiffness: 110, mass: 0.9 },
        })
      : 1;

  // Hitung goyangan kotak saat fase shakeStart..shakeEnd
  let boxRotateDeg = 0;
  let boxJumpY = 0;
  if (
    activeRound &&
    frame >= activeRound.shakeStart &&
    frame < activeRound.shakeEnd
  ) {
    const localShake = frame - activeRound.shakeStart;
    const shakeDur = activeRound.shakeEnd - activeRound.shakeStart;
    const envelope = interpolate(
      localShake,
      [0, 10, shakeDur - 10, shakeDur],
      [0, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    boxRotateDeg = Math.sin((localShake / fps) * Math.PI * 5.5) * 6.5 * envelope;
    if (activeRound.animal === "frog") {
      // Putaran 4: "kotaknya melompat-lompat!"
      boxJumpY =
        -Math.abs(Math.sin((localShake / fps) * Math.PI * 3.5)) * 26 * envelope;
    }
  }

  // Sedikit efek pop lembut saat kotak dibuka
  const openPopScale =
    activeRound && frame >= activeRound.boxOpenFrame
      ? interpolate(
          spring({
            frame: frame - activeRound.boxOpenFrame,
            fps,
            config: { damping: 18, stiffness: 140 },
          }),
          [0, 0.5, 1],
          [0.96, 1.05, 1],
        )
      : 1;

  // Saat hewan sudah reveal penuh, kotak memudar lembut agar fokus 100% pada hewan
  const boxRevealOpacity =
    activeRound && frame >= activeRound.revealStart
      ? interpolate(
          frame,
          [activeRound.revealStart, activeRound.revealStart + 18],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 1;

  const boxOpacity = introBoxEnter * roundBoxEnter * boxRevealOpacity;
  const boxScale =
    interpolate(introBoxEnter * roundBoxEnter, [0, 1], [0.84, 1]) *
    openPopScale;
  const boxTranslateY =
    interpolate(introBoxEnter * roundBoxEnter, [0, 1], [28, 0]) + boxJumpY;

  // Status SoundWaveCue (jeda interaktif minimal 3 detik)
  const showSoundWave = Boolean(
    activeRound &&
      frame >= activeRound.guessStart &&
      frame < activeRound.guessEnd,
  );

  // Status Reveal Hewan & WordBadge
  const showAnimal = Boolean(
    activeRound && frame >= activeRound.boxOpenFrame + 8,
  );
  const showWordBadge = Boolean(
    activeRound && frame >= activeRound.revealStart,
  );

  const animalEnter =
    activeRound && showAnimal
      ? spring({
          frame: frame - (activeRound.boxOpenFrame + 8),
          fps,
          config: { damping: 19, stiffness: 100, mass: 1 },
        })
      : 0;

  const animalFadeOut =
    activeRound && showAnimal
      ? interpolate(
          frame,
          [activeRound.endFrame - 15, activeRound.endFrame],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 1;

  // Gerakan halus hewan saat tampil (bernapas / bergoyang lembut / melompat pelan untuk katak)
  let animalMotionY = 0;
  let animalMotionRotate = 0;
  if (activeRound && showAnimal) {
    const fAnimal = frame - activeRound.revealStart;
    if (fAnimal > 0) {
      animalMotionY = Math.sin((fAnimal / fps) * Math.PI * 1.4) * 5;
      if (
        activeRound.animal === "duck" &&
        frame >= activeRound.celebrationLine.startFrame
      ) {
        animalMotionRotate = Math.sin((fAnimal / fps) * Math.PI * 2.6) * 4.5;
      }
      if (
        activeRound.animal === "frog" &&
        frame >= activeRound.celebrationLine.startFrame
      ) {
        animalMotionY = -Math.abs(Math.sin((fAnimal / fps) * Math.PI * 2.1)) * 34;
      }
    }
  }

  return (
    <>
      {/* WordBadge 1 kata besar di bagian atas area aman (SAFE_AREA 10%) */}
      {activeRound && showWordBadge && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 32,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <WordBadge
            word={activeRound.badgeWord}
            localFrame={frame - activeRound.revealStart}
            durationInFrames={activeRound.endFrame - activeRound.revealStart}
            accentColor={ANIMAL_META[activeRound.animal].accentColor}
          />
        </div>
      )}

      {/* Indikator gelombang suara lembut di atas kotak selama fase tebak */}
      {activeRound && showSoundWave && (
        <div
          style={{
            position: "absolute",
            bottom: 492,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <SoundWaveCue
            localFrame={frame - activeRound.guessStart}
            durationInFrames={activeRound.guessEnd - activeRound.guessStart}
            accentColor={ANIMAL_META[activeRound.animal].accentColor}
          />
        </div>
      )}

      {/* Kotak Kejutan di pusat karpet */}
      {boxOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            bottom: 142,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              opacity: boxOpacity,
              transform: `translateY(${boxTranslateY}px) scale(${boxScale}) rotate(${boxRotateDeg}deg)`,
              transformOrigin: "center bottom",
            }}
          >
            <GiftBox isOpen={isBoxOpen} width={350} height={350} />
          </div>
        </div>
      )}

      {/* Hewan Fokus di pusat panggung saat kotak dibuka & di-reveal */}
      {activeRound && showAnimal && (
        <div
          style={{
            position: "absolute",
            bottom: 152,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              opacity: animalEnter * animalFadeOut,
              transform: `translateY(${interpolate(animalEnter, [0, 1], [60, 0]) + animalMotionY}px) scale(${interpolate(animalEnter, [0, 1], [0.68, 1])}) rotate(${animalMotionRotate}deg)`,
              transformOrigin: "center bottom",
            }}
          >
            {ANIMAL_META[activeRound.animal].render(370)}
          </div>
        </div>
      )}
    </>
  );
};

/**
 * Segmen 6: Tinjauan Cepat (4 hewan berjajar 2x2 di tengah) & Tebakan Terakhir (jawaban: Bebek).
 */
const ReviewAndQuizStage: React.FC<{
  frame: number;
  fps: number;
  timeline: Ep1Timeline;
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

  const animals: readonly Ep1AnimalId[] = ["cat", "duck", "cow", "frog"];

  // Sorotan bergilir saat ep1_20 ("Ada kucing, bebek, sapi, dan katak")
  let highlightedAnimal: Ep1AnimalId | null = null;
  const recapDuration = review.recapLine.durationInFrames;
  const recapLocal = frame - review.recapLine.startFrame;
  if (recapLocal >= recapDuration * 0.42 && recapLocal < recapDuration) {
    const progress =
      (recapLocal - recapDuration * 0.42) / (recapDuration * 0.58);
    const idx = Math.min(3, Math.max(0, Math.floor(progress * 4)));
    highlightedAnimal = animals[idx];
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
      {/* Indikator SoundWaveCue di atas grid saat tebakan terakhir */}
      {isGuessing && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 12,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <SoundWaveCue
            localFrame={frame - review.guessStart}
            durationInFrames={review.guessEnd - review.guessStart}
            accentColor={PALETTE.accents.butterYellow}
          />
        </div>
      )}

      {/* WordBadge BEBEK saat jawaban benar terungkap */}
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
            word="BEBEK"
            localFrame={frame - review.answerRevealFrame}
            durationInFrames={review.endFrame - review.answerRevealFrame}
            accentColor={PALETTE.accents.butterYellow}
          />
        </div>
      )}

      {/* Grid 2x2 empat hewan di pusat layar (aman di dalam SAFE_AREA) */}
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
            gridTemplateColumns: "repeat(2, 290px)",
            gap: 24,
          }}
        >
          {animals.map((animalId) => {
            const meta = ANIMAL_META[animalId];
            const isCorrectWinner = isAnswered && animalId === "duck";
            const isRecapFocus = !isAnswered && highlightedAnimal === animalId;
            const isDimmed = isAnswered && animalId !== "duck";

            const cardScale = isCorrectWinner
              ? interpolate(answerSpring, [0, 1], [1, 1.09])
              : isRecapFocus
                ? 1.05
                : 1;

            return (
              <div
                key={animalId}
                style={{
                  backgroundColor: isCorrectWinner
                    ? PALETTE.environment.sunlightButter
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
                  height: 228,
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
                  {meta.render(156)}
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
 * Segmen 7: Banner lembut "Sampai Jumpa!" di atas Mila & Bobo saat penutup.
 */
const OutroBanner: React.FC<{
  frame: number;
  timeline: Ep1Timeline;
}> = ({ frame, timeline }) => {
  if (frame < timeline.outro.byeLine.startFrame) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.top + 48,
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
  );
};

/**
 * Episode 1: Kotak Kejutan Suara Hewan
 * Format YouTube 16:9 (1920x1080, 30 fps), gaya pastel low-stimulation ramah balita.
 */
export const Episode1: React.FC<Episode1Props> = ({
  manifest = null,
  enableMissingAudioFallback = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timeline = useMemo(
    () => buildEp1Timeline(manifest, fps),
    [manifest, fps],
  );

  // Auto-blink deterministik independen untuk Mila dan Bobo
  const milaBlinking = useAutoBlink(0);
  const boboBlinking = useAutoBlink(47);

  // Sinkronisasi mulut Mila dengan seluruh klip TTS aktif
  const milaMouthState = getSpeakingMouthState(
    frame,
    timeline.speechWindows,
    fps,
  );
  const milaState = getMilaState(frame, timeline);
  const boboState = getBoboState(frame, timeline);

  // Gerakan bernapas sangat halus agar karakter terasa hidup tanpa stimulasi berlebih
  const milaBreathY = Math.sin((frame / fps) * Math.PI * 0.9) * 2.5;
  const boboBreathY = Math.sin(((frame + 20) / fps) * Math.PI * 0.95) * 2.5;

  // Di Segmen 7 (Outro), Mila & Bobo meluncur lembut ke tengah untuk berpamitan
  const outroMove =
    frame >= timeline.outro.startFrame
      ? spring({
          frame: frame - timeline.outro.startFrame,
          fps,
          config: { damping: 24, stiffness: 80, mass: 1.1 },
        })
      : 0;
  const milaShiftX = interpolate(outroMove, [0, 1], [0, 320]);
  const boboShiftX = interpolate(outroMove, [0, 1], [0, -340]);

  // Fade-in lembut pembuka episode (0.5 detik) & fade-out lembut penutup (1 detik)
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

  // Durasi kedua trek BGM dengan crossfade halus 2 detik di peralihan Segmen 7 (Outro)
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
        {/* Latar ruang bermain pastel 1920x1080 */}
        <PlayroomBg />

        {/* Area Fokus Tengah: GiftBox + SoundWaveCue + Hewan + WordBadge (Segmen 1–5) */}
        <CenterBoxAndAnimalStage
          frame={frame}
          fps={fps}
          timeline={timeline}
        />

        {/* Segmen 6: Tinjauan 4 Hewan & Tebakan Terakhir */}
        <ReviewAndQuizStage frame={frame} fps={fps} timeline={timeline} />

        {/* Segmen 7: Banner Penutup Hangat */}
        <OutroBanner frame={frame} timeline={timeline} />

        {/* HostMila di sisi kiri (dalam safe-area 10%) */}
        <div
          style={{
            position: "absolute",
            left: SAFE_AREA.left + 8,
            bottom: 122,
            transform: `translate(${milaShiftX}px, ${milaBreathY}px)`,
          }}
        >
          <HostMila
            expression={milaState.expression}
            mouthState={milaMouthState}
            isBlinking={milaBlinking}
            handPose={milaState.handPose}
            width={408}
            height={480}
          />
        </div>

        {/* SidekickBobo di sisi kanan bawah (dalam safe-area 10%) */}
        <div
          style={{
            position: "absolute",
            right: SAFE_AREA.left + 16,
            bottom: 126,
            transform: `translate(${boboShiftX}px, ${boboBreathY}px)`,
          }}
        >
          <SidekickBobo
            expression={boboState.expression}
            isBlinking={boboBlinking}
            bodyPose={boboState.bodyPose}
            width={308}
            height={316}
          />
        </div>
      </AbsoluteFill>

      {/* =================================================================== */}
      {/* LAPISAN AUDIO (BGM CROSSFADE, TTS NARATOR MILA, SFX RAMAH BALITA)   */}
      {/* =================================================================== */}

      {/* BGM Utama (Segmen 1–6, loop, fade-in 1 dtk, crossfade keluar 2 dtk) */}
      <Sequence durationInFrames={mainBgmDuration} name="BGM: Playful Soft">
        <SafeAudio
          src={EP1_AUDIO.bgm.playfulSoft}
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
          src={EP1_AUDIO.bgm.calmOutro}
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

      {/* Seluruh SFX (Goyang Kotak, Suara Hewan, Reaksi Bobo, Pop, Sparkle) */}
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
