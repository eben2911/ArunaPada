import type { SpeechWindow } from "../../components/animations/SpeakingMouth";
import { VIDEO_CONFIG } from "../../design/palette";
import type { S2AudioManifest, S2AudioSegment } from "./types";

export type S2TimedSegment = {
  segment: S2AudioSegment;
  startFrame: number;
  /** Frame selesai ucapan VO (sebelum jeda respons balita 2–3 detik) */
  voEndFrame: number;
  /** Frame selesai segmen (termasuk jeda respons balita) */
  endFrame: number;
  durationInFrames: number;
  voDurationInFrames: number;
  pauseDurationInFrames: number;
};

export type S2TimedSfx = {
  key: string;
  src: string;
  startFrame: number;
  durationInFrames: number;
  volumeScale: number;
};

export type S2EpisodeTimeline = {
  fps: number;
  totalDurationInFrames: number;
  outroStartFrame: number;
  bgmCrossfadeFrames: number;
  segments: readonly S2TimedSegment[];
  speechWindows: readonly SpeechWindow[];
  sfxEvents: readonly S2TimedSfx[];
};

const secToFrames = (sec: number, fps: number): number => Math.round(sec * fps);

/**
 * Membangun timeline frame dinamis dari `audio_manifest.json` untuk episode Season 2.
 * Jika `actualDurationSec` sudah terisi (setelah TTS final diukur ffprobe),
 * seluruh frame & totalDurationInFrames otomatis menyesuaikan durasi aktual;
 * jika belum, memakai fallback 5.400 frame (180 detik @ 30 fps).
 */
export function buildSeason2Timeline(
  manifest: S2AudioManifest,
  fps: number = VIDEO_CONFIG.fps,
): S2EpisodeTimeline {
  const timedSegments: S2TimedSegment[] = [];
  const speechWindows: SpeechWindow[] = [];
  const sfxEvents: S2TimedSfx[] = [];

  let cursor = secToFrames(0.8, fps);
  let outroStartFrame: number | null = null;
  let hasActual = false;

  for (const seg of manifest.segments) {
    const voSec =
      seg.actualDurationSec !== null && seg.actualDurationSec > 0
        ? seg.actualDurationSec
        : seg.estimatedDurationSec;

    if (seg.actualDurationSec !== null && seg.actualDurationSec > 0) {
      hasActual = true;
    }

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

    seg.sfxCues.forEach((cue, idx) => {
      sfxEvents.push({
        key: `${seg.id}_sfx_${idx}`,
        src: cue.file,
        startFrame: Math.max(0, startFrame + secToFrames(cue.offsetSec, fps)),
        durationInFrames: secToFrames(1.8, fps),
        volumeScale: cue.volumeScale ?? 1.0,
      });
    });

    cursor = endFrame;
  }

  const fallbackTotal =
    manifest.totalDurationInFrames > 0
      ? manifest.totalDurationInFrames
      : secToFrames(manifest.targetDurationSec || 180, fps);

  const totalDurationInFrames = hasActual
    ? Math.max(fallbackTotal, cursor + secToFrames(1.5, fps))
    : Math.max(fallbackTotal, cursor);

  return {
    fps,
    totalDurationInFrames,
    outroStartFrame:
      outroStartFrame ?? Math.max(0, totalDurationInFrames - secToFrames(22, fps)),
    bgmCrossfadeFrames: secToFrames(2.0, fps),
    segments: timedSegments,
    speechWindows,
    sfxEvents,
  };
}
