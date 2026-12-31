import { interpolate } from "remotion";

export type ToyTransform = {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
};

export type Point2D = {
  x: number;
  y: number;
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const easeInOutCubic = (t: number): number => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

const easeOutCubic = (t: number): number => {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
};

/**
 * 1. `rejectBounce` (untuk mainan BESAR menuju Kotak Kecil: PlushElephant & BeachBall):
 * Mainan bergerak lembut ke arah kotak kecil, mentok sebentar dengan squash lembut
 * ("bonk!"), lalu memantul pelan kembali ke tengah layar.
 */
export function calculateRejectBounce(params: {
  localFrame: number;
  durationInFrames: number;
  center: Point2D;
  smallBox: Point2D;
}): ToyTransform {
  const { localFrame, durationInFrames, center, smallBox } = params;
  const p = clamp01(localFrame / Math.max(1, durationInFrames));

  // Fase A (0.00 - 0.36): Meluncur lembut dari tengah ke mulut kotak kecil
  if (p < 0.36) {
    const t = easeInOutCubic(p / 0.36);
    const arcY = -Math.sin(t * Math.PI) * 38;
    return {
      x: interpolate(t, [0, 1], [center.x, smallBox.x]),
      y: interpolate(t, [0, 1], [center.y, smallBox.y]) + arcY,
      scaleX: 1,
      scaleY: 1,
      rotation: interpolate(t, [0, 1], [0, 6]),
      opacity: 1,
    };
  }

  // Fase B (0.36 - 0.54): Mentok sebentar dengan squash lembut (ramah & lucu)
  if (p < 0.54) {
    const t = (p - 0.36) / 0.18;
    const squash = Math.sin(t * Math.PI);
    return {
      x: smallBox.x,
      y: smallBox.y + squash * 10,
      scaleX: 1 + squash * 0.13,
      scaleY: 1 - squash * 0.13,
      rotation: 6 - squash * 10,
      opacity: 1,
    };
  }

  // Fase C (0.54 - 1.00): Memantul pelan melengkung kembali ke tengah layar
  const t = easeOutCubic((p - 0.54) / 0.46);
  const bounceArcY = -Math.sin(t * Math.PI) * 72;
  const settleWobble = Math.sin(t * Math.PI * 2) * (1 - t) * 4;
  return {
    x: interpolate(t, [0, 1], [smallBox.x, center.x]),
    y: interpolate(t, [0, 1], [smallBox.y, center.y]) + bounceArcY,
    scaleX: 1,
    scaleY: 1,
    rotation: interpolate(t, [0, 1], [-4, 0]) + settleWobble,
    opacity: 1,
  };
}

/**
 * 2. `tooWidePeek` (untuk mainan KECIL menuju Kotak Besar: ToyCar & RubberDuck):
 * Mainan meluncur lembut ke pinggir kotak besar, berhenti tenang saat Bobo
 * mengintip kebingungan ("terlalu luas!"), lalu kembali melayang ke tengah layar.
 */
export function calculateTooWidePeek(params: {
  localFrame: number;
  durationInFrames: number;
  center: Point2D;
  largeBoxRim: Point2D;
}): ToyTransform {
  const { localFrame, durationInFrames, center, largeBoxRim } = params;
  const p = clamp01(localFrame / Math.max(1, durationInFrames));

  // Fase A (0.00 - 0.30): Meluncur halus ke pinggir kotak besar
  if (p < 0.3) {
    const t = easeInOutCubic(p / 0.3);
    const arcY = -Math.sin(t * Math.PI) * 32;
    return {
      x: interpolate(t, [0, 1], [center.x, largeBoxRim.x]),
      y: interpolate(t, [0, 1], [center.y, largeBoxRim.y]) + arcY,
      scaleX: 1,
      scaleY: 1,
      rotation: interpolate(t, [0, 1], [0, -5]),
      opacity: 1,
    };
  }

  // Fase B (0.30 - 0.70): Berhenti sebentar di pinggir kotak besar saat Bobo mengintip
  if (p < 0.7) {
    const t = (p - 0.3) / 0.4;
    const gentleTilt = Math.sin(t * Math.PI * 2) * 3.5;
    return {
      x: largeBoxRim.x,
      y: largeBoxRim.y + Math.sin(t * Math.PI) * 4,
      scaleX: 1,
      scaleY: 1,
      rotation: -5 + gentleTilt,
      opacity: 1,
    };
  }

  // Fase C (0.70 - 1.00): Melayang lembut kembali ke tengah layar
  const t = easeInOutCubic((p - 0.7) / 0.3);
  const arcY = -Math.sin(t * Math.PI) * 44;
  return {
    x: interpolate(t, [0, 1], [largeBoxRim.x, center.x]),
    y: interpolate(t, [0, 1], [largeBoxRim.y, center.y]) + arcY,
    scaleX: 1,
    scaleY: 1,
    rotation: interpolate(t, [0, 1], [-5, 0]),
    opacity: 1,
  };
}

/**
 * 3. `sortArcIntoBox`:
 * Mainan melengkung parabolik halus menuju kotak target (`large` atau `small`),
 * lalu mengecil dan memudar lembut saat masuk ke balik bibir depan kotak.
 */
export function calculateSortArcIntoBox(params: {
  localFrame: number;
  durationInFrames: number;
  center: Point2D;
  targetBox: Point2D;
  arcHeight?: number;
}): ToyTransform {
  const {
    localFrame,
    durationInFrames,
    center,
    targetBox,
    arcHeight = 115,
  } = params;
  const p = clamp01(localFrame / Math.max(1, durationInFrames));
  const t = easeInOutCubic(p);

  const x = interpolate(t, [0, 1], [center.x, targetBox.x]);
  const linearY = interpolate(t, [0, 1], [center.y, targetBox.y]);
  const parabolaY = -Math.sin(t * Math.PI) * arcHeight;

  // Mengecil lembut saat turun masuk ke balik bibir kotak (60%..100%)
  const shrink = interpolate(p, [0.58, 1], [1, 0.52], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(p, [0.76, 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dir = targetBox.x >= center.x ? 1 : -1;
  const rotation = Math.sin(t * Math.PI) * 10 * dir;

  return {
    x,
    y: linearY + parabolaY,
    scaleX: shrink,
    scaleY: shrink,
    rotation,
    opacity,
  };
}
