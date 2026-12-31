import { interpolate } from "remotion";

export type BreathingPhase = {
  /** 0 = kempis penuh, 1 = mengembang penuh (kurva sinusoidal sangat halus) */
  progress01: number;
  /** true selama fase tarik napas (0..75 frame), false selama fase hembuskan (75..150 frame) */
  isInhaling: boolean;
  /** Skala halus wrapper tubuh Bobo (1.0 -> 1.05) sinkron dengan lingkaran napas */
  breatheScale: number;
  /** Indeks siklus ke-berapa (0-based) */
  cycleIndex: number;
  /** Frame lokal di dalam 1 siklus (0..cycleFrames-1) */
  frameInCycle: number;
};

export const BREATH_HALF_CYCLE_FRAMES = 75; // 2.5 detik tarik / 2.5 detik hembuskan @ 30 fps
export const BREATH_FULL_CYCLE_FRAMES = BREATH_HALF_CYCLE_FRAMES * 2; // 150 frame = 5.0 detik

/**
 * Menghitung fase latihan tarik-hembuskan napas berbasis Math.sin yang sangat halus:
 * - 0..75 frame (2,5 detik): membesar pelan ("Tarik...")
 * - 75..150 frame (2,5 detik): mengecil pelan ("Hembuskan...")
 */
export function calculateBreathingPhase(
  localFrame: number,
  cycleFrames: number = BREATH_FULL_CYCLE_FRAMES,
): BreathingPhase {
  const safeFrame = Math.max(0, localFrame);
  const half = cycleFrames / 2;
  const cycleIndex = Math.floor(safeFrame / cycleFrames);
  const frameInCycle = safeFrame % cycleFrames;
  const isInhaling = frameInCycle < half;

  // Math.sin dari -PI/2 ke +PI/2 (tarik) lalu +PI/2 ke +3PI/2 (hembuskan) -> 0..1..0 mulus tanpa sudut tajam
  const angle = (frameInCycle / cycleFrames) * Math.PI * 2 - Math.PI / 2;
  const progress01 = (Math.sin(angle) + 1) / 2;
  const breatheScale = 1 + progress01 * 0.05; // 1.00 -> 1.05

  return {
    progress01,
    isInhaling,
    breatheScale,
    cycleIndex,
    frameInCycle,
  };
}

/**
 * Gerakan melayang pelan untuk `Balloon` (dengan opsi naik lebih tinggi di ep5_08).
 */
export function calculateBalloonFloat(
  frame: number,
  fps: number = 30,
  extraLiftPx: number = 0,
): { translateX: number; translateY: number; rotateDeg: number } {
  const t = frame / fps;
  return {
    translateX: Math.sin(t * Math.PI * 0.7) * 10,
    translateY: Math.sin(t * Math.PI * 1.1) * 12 - extraLiftPx,
    rotateDeg: Math.sin(t * Math.PI * 0.6) * 4,
  };
}

/**
 * Postur merunduk lembut untuk membungkus `SidekickBobo` saat `sad`
 * (tanpa mengubah props dasar `SidekickBobo`).
 */
export function calculateSlumpTransform(
  frame: number,
  startFrame: number,
  endFrame: number,
  fps: number = 30,
): { translateY: number; rotateDeg: number; scaleY: number } {
  if (frame < startFrame || frame >= endFrame) {
    return { translateY: 0, rotateDeg: 0, scaleY: 1 };
  }

  const transitionFrames = Math.round(fps * 0.6); // 18 frame masuk/keluar lembut
  const local = frame - startFrame;
  const dur = Math.max(transitionFrames * 2, endFrame - startFrame);

  const amount = interpolate(
    local,
    [0, transitionFrames, dur - transitionFrames, dur],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Sedikit ayunan sedih sangat pelan
  const sigh = Math.sin((local / fps) * Math.PI * 0.7) * 2 * amount;

  return {
    translateY: amount * 12 + sigh,
    rotateDeg: -amount * 4,
    scaleY: 1 - amount * 0.055,
  };
}

/**
 * Gerakan melayang naik pelan dan tenang untuk `SoapBubbles`.
 */
export function calculateSoapBubblesRise(
  frame: number,
  startFrame: number,
  fps: number = 30,
): { translateX: number; translateY: number; scale: number; opacity: number } {
  if (frame < startFrame) {
    return { translateX: 0, translateY: 40, scale: 0.8, opacity: 0 };
  }

  const local = frame - startFrame;
  const t = local / fps;
  const fadeIn = interpolate(local, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Naik pelan dan melayang membuai lembut (tidak menghilang keluar layar agar tetap terlihat indah)
  const gentleRise = interpolate(local, [0, fps * 6], [42, -32], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const floatWave = Math.sin(t * Math.PI * 0.85) * 12;
  const driftX = Math.sin(t * Math.PI * 0.55) * 16;

  return {
    translateX: driftX,
    translateY: gentleRise + floatWave,
    scale: interpolate(fadeIn, [0, 1], [0.82, 1]),
    opacity: fadeIn,
  };
}
