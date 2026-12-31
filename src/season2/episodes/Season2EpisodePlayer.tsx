import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ChannelCornerLogo } from "../../branding/ChannelCornerLogo";
import {
  SafeAudio,
  SoundWaveCue,
  WordBadge,
  getSpeakingMouthState,
  hasStaticAudioFile,
} from "../../components/animations";
import {
  S2_DEFAULT_MANIFESTS,
  S2_VISUAL_CONFIGS,
  buildSeason2Timeline,
  type S2AudioManifest,
  type S2EpisodeId,
  type S2SegmentVisualCue,
} from "../../data/season2";
import { AUDIO_FADE_FRAMES, AUDIO_VOLUME } from "../../design/audioConfig";
import { BRAND_PALETTE } from "../../design/brandTheme";
import { PALETTE, SAFE_AREA, STROKE } from "../../design/palette";
import {
  BoboRig,
  MilaRig,
  Season2ProgressDots,
  SoftTransition,
  SubtitleSoft,
  SvgProp,
  WarmPlayroomBackdrop,
} from "../components";
import { S2_SPRING_CONFIG, S2_TYPOGRAPHY } from "../theme";
import { ShapeToRealMorph } from "./ShapeToRealMorph";

export type Season2EpisodeProps = {
  /** Manifest audio dinamis (otomatis diisi calculateMetadata dari audio_manifest.json) */
  manifest?: S2AudioManifest | null;
  /** Toggle subtitle lembut ramah mata balita di bagian bawah */
  showSubtitles?: boolean;
  /** Tampilkan logo pojok kiri atas Aruna Pada */
  showCornerLogo?: boolean;
  /** Fallback aman bila file audio belum tersedia */
  enableMissingAudioFallback?: boolean;
};

type Season2EpisodePlayerProps = Season2EpisodeProps & {
  episodeId: S2EpisodeId;
};

const DEFAULT_CUE: S2SegmentVisualCue = {
  milaExpression: "happy",
  milaAction: "idle",
  boboExpression: "happy",
  boboAction: "idle",
};

/**
 * Season2EpisodePlayer — Mesin pemutar modular untuk seluruh 5 episode Season 2.
 * - Menggunakan `staticFile()` untuk semua SVG (`public/svg/s2/`) dan audio (`public/audio/`)
 * - Gerak melandai low-stimulation, jeda respons balita 2–3 detik dengan cue tenang
 * - Otomatis memakai track mixed `-14 LUFS` hasil `scripts/prepare_audio.mjs` bila tersedia,
 *   atau memutar track individual (BGM crossfade + TTS + SFX) secara aman via `SafeAudio`.
 */
export const Season2EpisodePlayer: React.FC<Season2EpisodePlayerProps> = ({
  episodeId,
  manifest,
  showSubtitles = true,
  showCornerLogo = true,
  enableMissingAudioFallback = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedManifest = manifest ?? S2_DEFAULT_MANIFESTS[episodeId];
  const visualConfig = S2_VISUAL_CONFIGS[episodeId];

  const timeline = useMemo(
    () => buildSeason2Timeline(resolvedManifest, fps),
    [resolvedManifest, fps],
  );

  // Temukan segmen aktif pada frame saat ini
  const activeTimed =
    timeline.segments.find(
      (s) => frame >= s.startFrame && frame < s.endFrame,
    ) ??
    (frame < (timeline.segments[0]?.startFrame ?? 0)
      ? timeline.segments[0]
      : timeline.segments[timeline.segments.length - 1]);

  const activeCue: S2SegmentVisualCue = activeTimed
    ? (visualConfig.visualsBySegmentKey[activeTimed.segment.segmentKey] ??
      DEFAULT_CUE)
    : DEFAULT_CUE;

  const segLocalFrame = activeTimed
    ? Math.max(0, frame - activeTimed.startFrame)
    : frame;

  const isSpeakingNow =
    Boolean(activeTimed) &&
    frame >= activeTimed.startFrame &&
    frame < activeTimed.voEndFrame;

  const isInResponsePause =
    Boolean(activeTimed) &&
    Boolean(activeCue.showResponseCue) &&
    frame >= activeTimed.voEndFrame &&
    frame < activeTimed.endFrame;

  const milaMouthState = getSpeakingMouthState(
    frame,
    timeline.speechWindows,
    fps,
  );

  // Hitung progres titik di pojok kanan atas
  let completedTopics = 0;
  if (activeTimed) {
    if (
      activeTimed.segment.section === "review" ||
      activeTimed.segment.section === "outro"
    ) {
      completedTopics = visualConfig.totalTopics;
    } else if (activeTimed.segment.topicIndex >= 0) {
      completedTopics = activeTimed.segment.topicIndex + 1;
    }
  }

  // Pada segmen Outro, Mila & Bobo mendekat hangat ke tengah panggung
  const isOutro = activeTimed?.segment.section === "outro";
  const outroMove = isOutro
    ? spring({
        frame: Math.max(0, frame - timeline.outroStartFrame),
        fps,
        config: S2_SPRING_CONFIG.gentle,
      })
    : 0;

  const isMirrorEpisode =
    episodeId === "S2E4-PermainanCermin" &&
    activeTimed?.segment.section !== "review" &&
    activeTimed?.segment.section !== "outro";

  const milaLeft = isOutro
    ? interpolate(outroMove, [0, 1], [SAFE_AREA.left + 8, 536])
    : isMirrorEpisode
      ? SAFE_AREA.left + 44
      : SAFE_AREA.left + 8;

  const boboRight = isOutro
    ? interpolate(outroMove, [0, 1], [SAFE_AREA.left + 12, 560])
    : isMirrorEpisode
      ? SAFE_AREA.left + 58
      : SAFE_AREA.left + 12;

  // Cek apakah track audio gabungan hasil prepare_audio.mjs sudah ada di public/
  const useMixedMasterTrack = hasStaticAudioFile(
    resolvedManifest.mixedTrackPublicPath,
  );

  const mainBgmDuration = Math.min(
    timeline.totalDurationInFrames,
    timeline.outroStartFrame + timeline.bgmCrossfadeFrames,
  );
  const outroBgmDuration = Math.max(
    1,
    timeline.totalDurationInFrames - timeline.outroStartFrame,
  );

  const tSec = segLocalFrame / fps;

  const renderCenterStage = () => {
    if (!activeTimed) return null;

    // 1. Segmen Ulasan (Review): grid kartu bersih seluruh objek yang dipelajari
    if (activeTimed.segment.section === "review") {
      const reviewEnter = spring({
        frame: segLocalFrame,
        fps,
        config: S2_SPRING_CONFIG.gentle,
      });
      return (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 178,
            left: SAFE_AREA.left + 210,
            right: SAFE_AREA.left + 210,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 22,
            zIndex: 4,
            opacity: reviewEnter,
            transform: `translateY(${interpolate(reviewEnter, [0, 1], [18, 0])}px)`,
          }}
        >
          {visualConfig.reviewProps.map((item, idx) => (
            <div
              key={item.path}
              style={{
                width: 210,
                backgroundColor: PALETTE.neutral.cloudWhite,
                border: `4px solid ${STROKE.color}`,
                boxShadow: `0 6px 0 ${item.color}`,
                borderRadius: 26,
                padding: "14px 12px 12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <SvgProp
                publicPath={item.path}
                width={132}
                height={132}
                localFrame={Math.max(0, segLocalFrame - idx * 4)}
              />
              <span
                style={{
                  fontFamily: S2_TYPOGRAPHY.headingFont,
                  fontSize: 22,
                  fontWeight: S2_TYPOGRAPHY.weights.bold,
                  color: BRAND_PALETTE.cocoaInk,
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      );
    }

    // 2. Segmen Outro: tengah bersih untuk Mila & Bobo berdekatan
    if (activeTimed.segment.section === "outro") {
      return null;
    }

    // 3. Episode 4 — Bingkai Cermin Kayu Pastel di tengah panggung
    if (episodeId === "S2E4-PermainanCermin") {
      const mirrorCuePath = activeCue.props?.[0];
      return (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 162,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 4,
          }}
        >
          <div style={{ position: "relative", width: 396, height: 508 }}>
            <SvgProp
              publicPath="svg/s2/ep4/mirror-frame.svg"
              width={396}
              height={508}
              localFrame={frame}
              glowColor={BRAND_PALETTE.butterSun}
            />
            {mirrorCuePath && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SvgProp
                  publicPath={mirrorCuePath}
                  width={236}
                  height={236}
                  localFrame={segLocalFrame}
                />
              </div>
            )}
          </div>
        </div>
      );
    }

    // 4. Episode 5 — Transformasi Siluet Bentuk -> Benda Nyata dengan Stroke Highlight
    if (
      episodeId === "S2E5-WarnaBentukNyata" &&
      activeCue.morphPhase &&
      activeCue.props?.[0] &&
      activeCue.morphRealProp &&
      activeCue.morphShapeType
    ) {
      return (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 240,
            display: "flex",
            justifyContent: "center",
            zIndex: 4,
          }}
        >
          <ShapeToRealMorph
            silhouettePath={activeCue.props[0]}
            realObjectPath={activeCue.morphRealProp}
            shapeType={activeCue.morphShapeType}
            phase={activeCue.morphPhase}
            localFrame={segLocalFrame}
            accentColor={activeCue.badgeColor ?? visualConfig.accentColor}
            size={348}
          />
        </div>
      );
    }

    // 5. Properti standar S2E1 / S2E2 / S2E3 (1 fokus besar atau 2 berdampingan untuk tekstur)
    const propsList = activeCue.props ?? [];
    if (propsList.length === 0) {
      return null;
    }

    if (propsList.length === 2) {
      // Khusus S2E3 perbandingan Kapas Lembut & Kayu Bertekstur
      const focusIdx =
        activeTimed.segment.segmentKey === "touch_1"
          ? 0
          : activeTimed.segment.segmentKey === "touch_2"
            ? 1
            : -1;
      const labels = ["LEMBUT", "BERTEKSTUR"];

      return (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 236,
            display: "flex",
            justifyContent: "center",
            gap: 44,
            zIndex: 4,
          }}
        >
          {propsList.map((propPath, idx) => {
            const focused = focusIdx === -1 || focusIdx === idx;
            return (
              <div
                key={propPath}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                  opacity: focused ? 1 : 0.65,
                  transform: `scale(${focused ? 1.04 : 0.94})`,
                }}
              >
                <SvgProp
                  publicPath={propPath}
                  width={264}
                  height={264}
                  localFrame={segLocalFrame}
                  glowColor={
                    idx === 0
                      ? PALETTE.accents.blushPink
                      : PALETTE.environment.warmSoil
                  }
                />
                <div
                  style={{
                    backgroundColor: PALETTE.neutral.cloudWhite,
                    border: `3.5px solid ${STROKE.color}`,
                    borderRadius: 999,
                    padding: "6px 22px",
                    fontFamily: S2_TYPOGRAPHY.headingFont,
                    fontSize: 24,
                    fontWeight: S2_TYPOGRAPHY.weights.bold,
                    color: BRAND_PALETTE.cocoaInk,
                  }}
                >
                  {labels[idx]}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    // Satu properti fokus besar di tengah panggung dengan gerak mikro sangat halus
    const mainProp = propsList[0];
    const isButterfly = mainProp.includes("butterfly");
    const isBell = mainProp.includes("bell");
    const floatY = isButterfly
      ? Math.sin(tSec * Math.PI * 1.1) * 16
      : Math.sin(tSec * Math.PI * 0.85) * 6;
    const floatX = isButterfly ? Math.sin(tSec * Math.PI * 0.55) * 22 : 0;
    const swingDeg = isBell ? Math.sin(tSec * Math.PI * 1.8) * 7 : 0;

    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 246,
          display: "flex",
          justifyContent: "center",
          zIndex: 4,
          transform: `translate(${floatX}px, ${floatY}px)`,
        }}
      >
        <SvgProp
          publicPath={mainProp}
          width={344}
          height={344}
          localFrame={segLocalFrame}
          glowColor={activeCue.badgeColor ?? visualConfig.accentColor}
          rotateDeg={swingDeg}
        />
      </div>
    );
  };

  return (
    <SoftTransition
      durationInFrames={timeline.totalDurationInFrames}
      fadeInFrames={18}
      fadeOutFrames={24}
    >
      {/* Latar ruangan pastel hangat */}
      <WarmPlayroomBackdrop mood={visualConfig.roomMood} />

      {/* Logo pojok kiri atas Aruna Pada */}
      {showCornerLogo && <ChannelCornerLogo />}

      {/* Progres titik lembut di kanan atas */}
      {activeTimed && activeTimed.segment.section !== "intro" && (
        <Season2ProgressDots
          total={visualConfig.totalTopics}
          completed={completedTopics}
          activeColor={visualConfig.accentColor}
          badgeLabel={visualConfig.progressLabel}
        />
      )}

      {/* WordBadge besar ramah balita di atas tengah safe-area */}
      {activeCue.badgeWord && activeTimed && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 16,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 10,
          }}
        >
          <WordBadge
            word={activeCue.badgeWord}
            localFrame={segLocalFrame}
            durationInFrames={activeTimed.durationInFrames}
            accentColor={activeCue.badgeColor ?? visualConfig.accentColor}
          />
        </div>
      )}

      {/* Indikator tenang selama jeda respons balita 2–3 detik */}
      {isInResponsePause && activeTimed && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 132,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 9,
          }}
        >
          <SoundWaveCue
            localFrame={frame - activeTimed.voEndFrame}
            durationInFrames={activeTimed.pauseDurationInFrames}
            accentColor={visualConfig.accentColor}
            width={200}
            height={78}
          />
        </div>
      )}

      {/* Panggung tengah sesuai episode */}
      {renderCenterStage()}

      {/* Host Mila (kiri) */}
      <div
        style={{
          position: "absolute",
          left: milaLeft,
          bottom: 118,
          zIndex: 6,
        }}
      >
        <MilaRig
          expression={activeCue.milaExpression}
          action={activeCue.milaAction}
          mirrorSubPose={activeCue.mirrorSubPose}
          mouthState={milaMouthState}
          highlightPart={activeCue.highlightPart ?? null}
          actionFrame={segLocalFrame}
          width={388}
          height={457}
        />
      </div>

      {/* Sidekick Bobo (kanan; hadap kiri memantul saat Permainan Cermin) */}
      <div
        style={{
          position: "absolute",
          right: boboRight,
          bottom: 122,
          zIndex: 6,
        }}
      >
        <BoboRig
          expression={activeCue.boboExpression}
          action={activeCue.boboAction}
          mirrorSubPose={activeCue.mirrorSubPose}
          facing={isMirrorEpisode ? "left" : "right"}
          highlightPart={activeCue.highlightPart ?? null}
          actionFrame={segLocalFrame}
          width={296}
          height={304}
        />
      </div>

      {/* Subtitle lembut opsional / toggleable */}
      <SubtitleSoft
        text={isSpeakingNow && activeTimed ? activeTimed.segment.text : null}
        visible={showSubtitles}
        localFrame={segLocalFrame}
        durationInFrames={activeTimed?.voDurationInFrames ?? 90}
      />

      {/* =================================================================== */}
      {/* LAPISAN AUDIO PORTABEL (`staticFile()` via `SafeAudio`)             */}
      {/* =================================================================== */}
      {useMixedMasterTrack ? (
        <Sequence
          durationInFrames={timeline.totalDurationInFrames}
          name="Audio Master Mix (-14 LUFS)"
        >
          <SafeAudio
            src={resolvedManifest.mixedTrackPublicPath}
            volume={1.0}
            enableMissingAudioFallback={enableMissingAudioFallback}
            name={`${visualConfig.slug}-mix.mp3`}
          />
        </Sequence>
      ) : (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          {/* BGM Utama (Segmen Pembuka s.d. Ulasan) */}
          <Sequence
            durationInFrames={mainBgmDuration}
            name="BGM: Playful Soft"
          >
            <SafeAudio
              src={resolvedManifest.bgmTrack}
              volume={AUDIO_VOLUME.bgm}
              loop
              fadeInFrames={AUDIO_FADE_FRAMES.bgmFadeIn}
              fadeOutFrames={timeline.bgmCrossfadeFrames}
              durationInFrames={mainBgmDuration}
              enableMissingAudioFallback={enableMissingAudioFallback}
              name="bgm_playful_soft.mp3"
            />
          </Sequence>

          {/* BGM Outro (Crossfade lembut 2 dtk + fade-out akhir 2 dtk) */}
          <Sequence
            from={timeline.outroStartFrame}
            durationInFrames={outroBgmDuration}
            name="BGM: Calm Outro"
          >
            <SafeAudio
              src={resolvedManifest.outroBgmTrack}
              volume={AUDIO_VOLUME.bgm}
              loop
              fadeInFrames={timeline.bgmCrossfadeFrames}
              fadeOutFrames={timeline.bgmCrossfadeFrames}
              durationInFrames={outroBgmDuration}
              enableMissingAudioFallback={enableMissingAudioFallback}
              name="bgm_calm_outro.mp3"
            />
          </Sequence>

          {/* Klip VO TTS (otomatis terputar begitu file .wav/.mp3 dimasukkan ke public/audio/tts/s2/) */}
          {timeline.segments.map((item) => (
            <Sequence
              key={item.segment.id}
              from={item.startFrame}
              durationInFrames={item.voDurationInFrames}
              name={`VO: ${item.segment.id}`}
            >
              <SafeAudio
                src={item.segment.ttsPublicPath}
                volume={AUDIO_VOLUME.tts}
                enableMissingAudioFallback={enableMissingAudioFallback}
                name={item.segment.id}
              />
            </Sequence>
          ))}

          {/* Cue SFX ramah balita */}
          {timeline.sfxEvents.map((sfx) => (
            <Sequence
              key={sfx.key}
              from={sfx.startFrame}
              durationInFrames={sfx.durationInFrames}
              name={`SFX: ${sfx.key}`}
            >
              <SafeAudio
                src={sfx.src}
                volume={AUDIO_VOLUME.sfx * sfx.volumeScale}
                fadeInFrames={AUDIO_FADE_FRAMES.sfxSoftFade}
                enableMissingAudioFallback={enableMissingAudioFallback}
                name={sfx.key}
              />
            </Sequence>
          ))}
        </AbsoluteFill>
      )}
    </SoftTransition>
  );
};
