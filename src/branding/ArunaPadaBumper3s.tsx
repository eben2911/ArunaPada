import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ArunaPadaLockup,
  type ArunaPadaIconAnimation,
} from "../assets/branding";
import { SidekickBobo } from "../assets/characters/SidekickBobo";
import { SafeAudio, useAutoBlink } from "../components/animations";
import { AUDIO_FADE_FRAMES, AUDIO_VOLUME } from "../design/audioConfig";
import { BRAND_PALETTE, BRAND_TYPOGRAPHY } from "../design/brandTheme";
import { SAFE_AREA, VIDEO_CONFIG } from "../design/palette";

export const BUMPER_3S_DURATION_FRAMES = 90;

export type ArunaPadaBumperMode = "intro" | "transition";

export type ArunaPadaBumper3sProps = {
  /** Subjudul di bawah "Aruna Pada" (default: "Langkah Kecil, Belajar Pelan"; bisa diisi judul episode saat transisi) */
  subtitle?: string;
  /** Mode intro/outro bersih atau mode transisi kompilasi dengan Bobo mungil di pojok kanan bawah safe-area */
  mode?: ArunaPadaBumperMode;
  /** Putar SFX lembut (sfx_pop & sfx_sparkle_correct) */
  withAudio?: boolean;
  /** Izinkan fallback aman jika file audio belum tersedia di public/audio/sfx */
  enableMissingAudioFallback?: boolean;
};

const BUMPER_SFX = {
  pop: "audio/sfx/sfx_pop.mp3",
  sparkle: "audio/sfx/sfx_sparkle_correct.mp3",
} as const;

/**
 * ArunaPadaBumper3s — Animasi bumper logo resmi "Aruna Pada" tepat 3 detik
 * (90 frame @ 30 fps, 1920x1080) bergaya low-stimulation dengan spring damping tinggi:
 * - Frame 0–24  : Bukit softSage naik pelan + matahari fajar terbit halus (sfx_pop lembut)
 * - Frame 24–45 : 7 titik sinar muncul berurutan (+2 frame/titik), jejak kaki & wordmark + subtitle fade-in & naik halus 16px (sfx_sparkle lembut)
 * - Frame 45–72 : Fase tenang (hold) + napas skala tipis 1.0 -> 1.02 -> 1.0 khusus titik sinar
 * - Frame 72–90 : Fade-out mulus menuju krem pagi agar menyambung halus ke episode
 */
export const ArunaPadaBumper3s: React.FC<ArunaPadaBumper3sProps> = ({
  subtitle = BRAND_TYPOGRAPHY.tagline,
  mode = "intro",
  withAudio = true,
  enableMissingAudioFallback = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const boboBlinking = useAutoBlink(14);

  // =========================================================================
  // FASE 1 (Frame 0–24): Bukit softSage naik pelan -> Matahari fajar terbit
  // =========================================================================
  const circleBgOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const hillSpring = spring({
    frame,
    fps,
    config: { damping: 26, stiffness: 120, mass: 1.0 },
  });
  const bgHillTranslateY = interpolate(hillSpring, [0, 1], [190, 0]);
  const iconHillOffsetY = interpolate(hillSpring, [0, 1], [108, 0]);

  const sunSpring =
    frame < 6
      ? 0
      : spring({
          frame: frame - 6,
          fps,
          config: { damping: 24, stiffness: 115, mass: 1.0 },
        });
  const iconSunOffsetY = interpolate(sunSpring, [0, 1], [68, 0]);
  const iconSunOpacity = interpolate(frame, [6, 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ambientGlowOpacity = interpolate(frame, [6, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // =========================================================================
  // FASE 2 (Frame 24–45): 7 titik sinar berurutan (+2 frame/titik),
  // jejak kaki mungil, serta wordmark + subtitle fade-in & translateY 16px -> 0
  // =========================================================================
  const rayProgress = Array.from({ length: 7 }, (_, idx) => {
    const startFrame = 24 + idx * 2; // 24, 26, 28, 30, 32, 34, 36
    if (frame < startFrame) {
      return 0;
    }
    return spring({
      frame: frame - startFrame,
      fps,
      config: { damping: 20, stiffness: 190, mass: 0.7 },
    });
  });

  const footprintProgress =
    frame < 28
      ? 0
      : spring({
          frame: frame - 28,
          fps,
          config: { damping: 22, stiffness: 150, mass: 0.8 },
        });

  const textSpring =
    frame < 26
      ? 0
      : spring({
          frame: frame - 26,
          fps,
          config: { damping: 24, stiffness: 135, mass: 0.9 },
        });
  const textOpacity = interpolate(frame, [26, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textTranslateY = interpolate(textSpring, [0, 1], [16, 0]);

  // =========================================================================
  // FASE 3 (Frame 45–72): Hold tenang + pernapasan tipis 1.0 -> 1.02 -> 1.0
  // hanya pada kelompok 7 titik sinar matahari
  // =========================================================================
  const holdProgress = interpolate(frame, [45, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const raysBreathScale =
    frame >= 45 && frame <= 72 ? 1 + 0.02 * Math.sin(holdProgress * Math.PI) : 1;

  // =========================================================================
  // FASE 4 (Frame 72–90): Fade-out mulus menuju krem pagi (morningCream)
  // =========================================================================
  const outroFadeOpacity = interpolate(frame, [72, 88], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const iconAnimation: ArunaPadaIconAnimation = {
    hillOffsetY: iconHillOffsetY,
    sunOffsetY: iconSunOffsetY,
    sunOpacity: iconSunOpacity,
    rayProgress,
    raysBreathScale,
    footprintProgress,
    circleBgOpacity,
  };

  // Animasi Bobo mungil khusus mode "transition" di pojok kanan bawah safe-area
  const boboSpring =
    mode === "transition" && frame >= 28
      ? spring({
          frame: frame - 28,
          fps,
          config: { damping: 22, stiffness: 120, mass: 0.9 },
        })
      : 0;
  const boboTranslateY = interpolate(boboSpring, [0, 1], [28, 0]);
  const boboOpacity =
    mode === "transition"
      ? interpolate(frame, [28, 40], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND_PALETTE.morningCream }}>
      {/* Lapisan Visual Bumper yang melakukan fade-out mulus di frame 72–90 */}
      <AbsoluteFill style={{ opacity: outroFadeOpacity }}>
        {/* Pendaran langit fajar lembut & lengkung bukit softSage di tepi bawah layar */}
        <svg
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          viewBox={`0 0 ${VIDEO_CONFIG.width} ${VIDEO_CONFIG.height}`}
          style={{ position: "absolute", inset: 0 }}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="bumper-dawn-aura" cx="50%" cy="44%" r="52%">
              <stop
                offset="0%"
                stopColor={BRAND_PALETTE.butterSun}
                stopOpacity={0.28}
              />
              <stop
                offset="52%"
                stopColor={BRAND_PALETTE.peachDawn}
                stopOpacity={0.1}
              />
              <stop
                offset="100%"
                stopColor={BRAND_PALETTE.morningCream}
                stopOpacity={0}
              />
            </radialGradient>
          </defs>

          <rect
            width={VIDEO_CONFIG.width}
            height={VIDEO_CONFIG.height}
            fill="url(#bumper-dawn-aura)"
            opacity={ambientGlowOpacity}
          />

          {/* Lengkung bukit softSage halus naik perlahan dari bawah layar (tetap di bawah area fokus) */}
          <g transform={`translate(0, ${bgHillTranslateY})`}>
            <path
              d="M 0 946 C 480 874, 1440 874, 1920 946 L 1920 1080 L 0 1080 Z"
              fill={BRAND_PALETTE.support.sageHillBack}
              opacity={0.72}
            />
            <path
              d="M 0 982 C 520 924, 1400 924, 1920 982 L 1920 1080 L 0 1080 Z"
              fill={BRAND_PALETTE.softSage}
            />
            <path
              d="M 0 982 C 520 924, 1400 924, 1920 982"
              fill="none"
              stroke={BRAND_PALETTE.support.sageHillDeep}
              strokeWidth={3.5}
              opacity={0.55}
            />
          </g>
        </svg>

        {/* Fokus Utama di Tengah Safe Area: ArunaPadaLockup (stacked) */}
        <div
          style={{
            position: "absolute",
            left: SAFE_AREA.left,
            top: SAFE_AREA.top,
            width: SAFE_AREA.width,
            height: SAFE_AREA.height,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 34,
            boxSizing: "border-box",
          }}
        >
          <ArunaPadaLockup
            layout="stacked"
            showTagline={Boolean(subtitle)}
            tagline={subtitle}
            taglinePill={mode === "transition"}
            showCircleBg
            iconSize={284}
            titleSize={106}
            taglineSize={mode === "transition" ? 30 : 34}
            iconAnimation={iconAnimation}
            textStyle={{
              opacity: textOpacity,
              transform: `translateY(${textTranslateY}px)`,
            }}
          />
        </div>

        {/* Mode "transition": SidekickBobo mungil tersenyum tenang di pojok kanan bawah safe-area */}
        {mode === "transition" && boboOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              right: SAFE_AREA.left + 12,
              bottom: SAFE_AREA.marginY - 12,
              opacity: boboOpacity,
              transform: `translateY(${boboTranslateY}px)`,
            }}
          >
            <SidekickBobo
              expression="happy"
              isBlinking={boboBlinking}
              bodyPose="idle"
              width={182}
              height={187}
            />
          </div>
        )}
      </AbsoluteFill>

      {/* =================================================================== */}
      {/* LAPISAN AUDIO LEMBUT (OPSI withAudio, RAMAH TELINGA BALITA)         */}
      {/* =================================================================== */}
      {withAudio && (
        <>
          {/* Fase 1 (Frame 6): sfx_pop.mp3 sangat lembut saat matahari mulai terbit */}
          <Sequence
            from={6}
            durationInFrames={28}
            name="SFX: Sunrise Soft Pop"
          >
            <SafeAudio
              src={BUMPER_SFX.pop}
              volume={AUDIO_VOLUME.sfx * 0.45}
              fadeInFrames={AUDIO_FADE_FRAMES.sfxSoftFade}
              fadeOutFrames={6}
              durationInFrames={28}
              enableMissingAudioFallback={enableMissingAudioFallback}
              name="sfx_pop.mp3"
            />
          </Sequence>

          {/* Fase 2 (Frame 24): sfx_sparkle_correct.mp3 lembut saat titik sinar & wordmark muncul */}
          <Sequence
            from={24}
            durationInFrames={54}
            name="SFX: Dawn Sparkle"
          >
            <SafeAudio
              src={BUMPER_SFX.sparkle}
              volume={AUDIO_VOLUME.sfx * 0.5}
              fadeInFrames={AUDIO_FADE_FRAMES.sfxSoftFade}
              fadeOutFrames={12}
              durationInFrames={54}
              enableMissingAudioFallback={enableMissingAudioFallback}
              name="sfx_sparkle_correct.mp3"
            />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
