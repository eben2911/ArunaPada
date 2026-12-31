import type { SpeechWindow } from "../components/animations/SpeakingMouth";
import type { S3AudioManifest, S3AudioSegment } from "../data/season3";
import { VIDEO_CONFIG } from "../design/palette";

export type S3TimedSegment = {
  segment: S3AudioSegment;
  startFrame: number;
  voEndFrame: number;
  endFrame: number;
  durationInFrames: number;
  voDurationInFrames: number;
  pauseDurationInFrames: number;
};

export type S3EpisodeTimeline = {
  fps: number;
  totalDurationInFrames: number;
  outroStartFrame: number;
  segments: readonly S3TimedSegment[];
  speechWindows: readonly SpeechWindow[];
};

const secToFrames = (sec: number, fps: number): number => Math.round(sec * fps);

/**
 * Membangun timeline frame dinamis Season 3 dari `audio_manifest.json`.
 * Menjamin total durasi minimal sama dengan durasi aktual file master MP3
 * (`mixedAudioDurationInFrames`) sehingga audio outro tidak pernah terpotong.
 */
export function buildSeason3Timeline(
  manifest: S3AudioManifest,
  fps: number = VIDEO_CONFIG.fps,
): S3EpisodeTimeline {
  const timedSegments: S3TimedSegment[] = [];
  const speechWindows: SpeechWindow[] = [];

  let cursor = secToFrames(0.8, fps);
  let outroStartFrame: number | null = null;

  for (const seg of manifest.segments) {
    const voSec =
      seg.actualDurationSec !== null && seg.actualDurationSec > 0
        ? seg.actualDurationSec
        : seg.estimatedDurationSec;

    const startFrame = cursor;
    const voDurationInFrames = Math.max(1, secToFrames(voSec, fps));
    const pauseDurationInFrames = Math.max(0, secToFrames(seg.pauseAfterSec, fps));
    const voEndFrame = startFrame + voDurationInFrames;
    const endFrame = voEndFrame + pauseDurationInFrames;

    if (seg.section === "outro" && outroStartFrame === null) {
      outroStartFrame = startFrame;
    }

    timedSegments.push({
      segment: seg,
      startFrame,
      voEndFrame,
      endFrame,
      durationInFrames: endFrame - startFrame,
      voDurationInFrames,
      pauseDurationInFrames,
    });

    speechWindows.push({
      startFrame,
      endFrame: voEndFrame,
    });

    cursor = endFrame;
  }

  const manifestTotal =
    manifest.totalDurationInFrames > 0
      ? manifest.totalDurationInFrames
      : secToFrames(manifest.targetDurationSec || 180, fps);

  const masterAudioFrames =
    manifest.mixedAudioDurationInFrames && manifest.mixedAudioDurationInFrames > 0
      ? manifest.mixedAudioDurationInFrames
      : manifest.mixedAudioDurationSec && manifest.mixedAudioDurationSec > 0
        ? Math.ceil(manifest.mixedAudioDurationSec * fps)
        : 0;

  const totalDurationInFrames = Math.max(
    manifestTotal,
    cursor + secToFrames(1.5, fps),
    masterAudioFrames,
  );

  return {
    fps,
    totalDurationInFrames,
    outroStartFrame:
      outroStartFrame ?? Math.max(0, totalDurationInFrames - secToFrames(22, fps)),
    segments: timedSegments,
    speechWindows,
  };
}
