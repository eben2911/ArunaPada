import React, { useMemo } from "react";
import {
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ChannelCornerLogo } from "../branding/ChannelCornerLogo";
import {
  SafeAudio,
  SoundWaveCue,
  WordBadge,
  getSpeakingMouthState,
} from "../components/animations";
import type { S3AudioManifest, S3EpisodeId, S3SegmentVisualCue } from "../data/season3";
import { SAFE_AREA } from "../design/palette";
import { BoboRig } from "../season2/components/BoboRig";
import { MilaRig } from "../season2/components/MilaRig";
import { SoftTransition } from "../season2/components/SoftTransition";
import { SubtitleSoft } from "../season2/components/SubtitleSoft";
import { S2_SPRING_CONFIG } from "../season2/theme";
import { Season3Backdrop } from "./Season3Backdrop";
import { Season3MotionStage, Season3ReviewGrid } from "./Season3MotionStage";
import { Season3ProgressDots } from "./Season3ProgressDots";
import { S3_DEFAULT_MANIFESTS, S3_VISUAL_CONFIGS } from "./episodes";
import { buildSeason3Timeline } from "./timeline";

export type Season3EpisodeProps = {
  /** Manifest audio dinamis (diisi calculateMetadata + durasi aktual master MP3) */
  manifest?: S3AudioManifest | null;
  /** Toggle subtitle ramah mata balita */
  showSubtitles?: boolean;
  /** Tampilkan logo pojok kiri atas (diatur false saat sudah dibungkus EpisodeWithOpening) */
  showCornerLogo?: boolean;
  /** Fallback aman bila file audio belum tersedia */
  enableMissingAudioFallback?: boolean;
};

type Season3EpisodePlayerProps = Season3EpisodeProps & {
  episodeId: S3EpisodeId;
};

const DEFAULT_CUE: S3SegmentVisualCue = {
  milaExpression: "happy",
  milaAction: "idle",
  boboExpression: "happy",
  boboAction: "idle",
};

/**
 * Season3EpisodePlayer — Mesin pemutar modular untuk seluruh 5 episode Season 3
 * ("Jalan-Jalan & Mengenal Dunia"):
 * - Hanya memutar 1 track master audio `-14 LUFS` (`public/audio/mixed/s3/<slug>-mix.mp3`)
 *   via `SafeAudio` (`staticFile()`) agar render Colab ringan dan sinkron 100%.
 * - Menggunakan ulang komponen inti Season 2 (`MilaRig`, `BoboRig`, `SoftTransition`,
 *   `SubtitleSoft`, `SoundWaveCue`, `WordBadge`) dengan latar, gerak panggung, dan
 *   progres bawah khusus Season 3.
 */
export const Season3EpisodePlayer: React.FC<Season3EpisodePlayerProps> = ({
  episodeId,
  manifest,
  showSubtitles = true,
  showCornerLogo = true,
  enableMissingAudioFallback = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedManifest = manifest ?? S3_DEFAULT_MANIFESTS[episodeId];
  const visualConfig = S3_VISUAL_CONFIGS[episodeId];

  const timeline = useMemo(
    () => buildSeason3Timeline(resolvedManifest, fps),
    [resolvedManifest, fps],
  );

  const activeTimed =
    timeline.segments.find(
      (s) => frame >= s.startFrame && frame < s.endFrame,
    ) ??
    (frame < (timeline.segments[0]?.startFrame ?? 0)
      ? timeline.segments[0]
      : timeline.segments[timeline.segments.length - 1]);

  const activeCue: S3SegmentVisualCue = activeTimed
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

  // Hitung progres titik bagian bawah
  let completedTopics = 0;
  if (activeTimed) {
    if (
      activeTimed.segment.section === "quiz" ||
      activeTimed.segment.section === "review" ||
      activeTimed.segment.section === "outro"
    ) {
      completedTopics = visualConfig.totalTopics;
    } else if (activeTimed.segment.topicIndex >= 0) {
      completedTopics = activeTimed.segment.topicIndex + 1;
    }
  }

  // Pada Outro, Mila & Bobo mendekat hangat ke tengah panggung
  const isOutro = activeTimed?.segment.section === "outro";
  const outroMove = isOutro
    ? spring({
        frame: Math.max(0, frame - timeline.outroStartFrame),
        fps,
        config: S2_SPRING_CONFIG.gentle,
      })
    : 0;

  const milaLeft = isOutro
    ? interpolate(outroMove, [0, 1], [SAFE_AREA.left + 8, 536])
    : SAFE_AREA.left + 8;

  const boboRight = isOutro
    ? interpolate(outroMove, [0, 1], [SAFE_AREA.left + 12, 560])
    : SAFE_AREA.left + 12;

  const renderCenterStage = () => {
    if (!activeTimed || activeTimed.segment.section === "outro") {
      return null;
    }

    // Segmen Ulasan: grid kartu bersih seluruh objek/profesi/tempat/alam
    if (activeTimed.segment.section === "review") {
      return (
        <Season3ReviewGrid
          items={visualConfig.reviewItems}
          localFrame={segLocalFrame}
          segmentDurationFrames={activeTimed.durationInFrames}
          sequentialHighlight={visualConfig.sequentialReviewHighlight}
        />
      );
    }

    // Panggung animasi tengah sesuai preset & aset SVG Season 3
    if (activeCue.motionPreset && activeCue.primaryProp) {
      return (
        <Season3MotionStage
          preset={activeCue.motionPreset}
          primaryProp={activeCue.primaryProp}
          secondaryProp={activeCue.secondaryProp}
          secondaryLabel={activeCue.secondaryLabel}
          accentColor={activeCue.badgeColor ?? visualConfig.accentColor}
          localFrame={segLocalFrame}
          segmentDurationFrames={activeTimed.durationInFrames}
          quizHighlight={activeCue.quizHighlight}
        />
      );
    }

    return null;
  };

  return (
    <SoftTransition
      durationInFrames={timeline.totalDurationInFrames}
      fadeInFrames={18}
      fadeOutFrames={24}
    >
      {/* Latar pastel Season 3 (road / town / nature) */}
      <Season3Backdrop theme={visualConfig.backdropTheme} />

      {/* Logo pojok kiri atas (jika dirender mandiri di luar EpisodeWithOpening) */}
      {showCornerLogo && <ChannelCornerLogo />}

      {/* WordBadge kata kunci besar di atas tengah safe-area */}
      {activeCue.badgeWord && activeTimed && (
        <div
          style={{
            position: "absolute",
            top: SAFE_AREA.top + 14,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 12,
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
            top: SAFE_AREA.top + 126,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 11,
          }}
        >
          <SoundWaveCue
            localFrame={frame - activeTimed.voEndFrame}
            durationInFrames={activeTimed.pauseDurationInFrames}
            accentColor={activeCue.badgeColor ?? visualConfig.accentColor}
            width={200}
            height={78}
          />
        </div>
      )}

      {/* Panggung tengah sesuai tema & animasi Season 3 */}
      {renderCenterStage()}

      {/* Host Mila (kiri) */}
      <div
        style={{
          position: "absolute",
          left: milaLeft,
          bottom: 138,
          zIndex: 8,
        }}
      >
        <MilaRig
          expression={activeCue.milaExpression}
          action={activeCue.milaAction}
          mouthState={milaMouthState}
          actionFrame={segLocalFrame}
          width={384}
          height={452}
        />
      </div>

      {/* Sidekick Bobo (kanan) */}
      <div
        style={{
          position: "absolute",
          right: boboRight,
          bottom: 142,
          zIndex: 8,
        }}
      >
        <BoboRig
          expression={activeCue.boboExpression}
          action={activeCue.boboAction}
          actionFrame={segLocalFrame}
          width={294}
          height={302}
        />
      </div>

      {/* Indikator progres halus di bagian bawah layar */}
      {activeTimed && activeTimed.segment.section !== "intro" && (
        <Season3ProgressDots
          total={visualConfig.totalTopics}
          completed={completedTopics}
          activeColor={visualConfig.accentColor}
          badgeLabel={visualConfig.progressLabel}
        />
      )}

      {/* Subtitle lembut opsional / toggleable */}
      <SubtitleSoft
        text={isSpeakingNow && activeTimed ? activeTimed.segment.text : null}
        visible={showSubtitles}
        localFrame={segLocalFrame}
        durationInFrames={activeTimed?.voDurationInFrames ?? 90}
      />

      {/* =================================================================== */}
      {/* 1 TRACK MASTER AUDIO TUNGGAL (-14 LUFS, RINGAN & SINKRON 100%)      */}
      {/* =================================================================== */}
      <Sequence
        durationInFrames={timeline.totalDurationInFrames}
        name={`Master Audio S3 (-14 LUFS): ${visualConfig.slug}-mix.mp3`}
      >
        <SafeAudio
          src={resolvedManifest.mixedTrackPublicPath}
          volume={1.0}
          enableMissingAudioFallback={enableMissingAudioFallback}
          name={`${visualConfig.slug}-mix.mp3`}
        />
      </Sequence>
    </SoftTransition>
  );
};
