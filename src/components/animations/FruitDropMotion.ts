import { interpolate } from "remotion";
import type { Point2D } from "./ToySortMotion";

export type FruitDropTransform = {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
  /** true jika buah sudah turun melewati bibir depan keranjang (ubah zIndex ke belakang bibir) */
  behindBasketRim: boolean;
};

export type BoboWrapperMotion = {
  translateX: number;
  translateY: number;
  rotateDeg: number;
  scaleX: number;
  scaleY: number;
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const easeInOutCubic = (t: number): number => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

/**
 * 1. Menyusun 1, 2, 3, atau 4 buah secara rapi dan lega di area tengah atas:
 * - 1: di tengah
 * - 2: sejajar horizontal berjarak lega
 * - 3: sejajar horizontal berjarak lega
 * - 4: grid 2x2 yang lapang
 */
export function getFruitDisplaySlots(
  count: 1 | 2 | 3 | 4,
  center: Point2D,
): Point2D[] {
  switch (count) {
    case 1:
      return [{ x: center.x, y: center.y }];
    case 2:
      return [
        { x: center.x - 132, y: center.y },
        { x: center.x + 132, y: center.y },
      ];
    case 3:
      return [
        { x: center.x - 216, y: center.y },
        { x: center.x, y: center.y },
        { x: center.x + 216, y: center.y },
      ];
    case 4:
      return [
        { x: center.x - 118, y: center.y - 84 },
        { x: center.x + 118, y: center.y - 84 },
        { x: center.x - 118, y: center.y + 84 },
        { x: center.x + 118, y: center.y + 84 },
      ];
  }
}

/**
 * 2. Menganimasikan buah meluncur parabolik halus dari posisinya masuk ke dalam
 * `PicnicBasket`, lalu mengecil lembut saat turun ke balik bibir depan keranjang.
 */
export function calculateFruitDropToBasket(params: {
  localFrame: number;
  durationInFrames: number;
  startPos: Point2D;
  basketEntry: Point2D;
  arcHeight?: number;
}): FruitDropTransform {
  const {
    localFrame,
    durationInFrames,
    startPos,
    basketEntry,
    arcHeight = 90,
  } = params;

  if (localFrame <= 0) {
    return {
      x: startPos.x,
      y: startPos.y,
      scale: 1,
      rotation: 0,
      opacity: 1,
      behindBasketRim: false,
    };
  }

  const p = clamp01(localFrame / Math.max(1, durationInFrames));
  const t = easeInOutCubic(p);

  const x = interpolate(t, [0, 1], [startPos.x, basketEntry.x]);
  const linearY = interpolate(t, [0, 1], [startPos.y, basketEntry.y]);
  const arcY = -Math.sin(t * Math.PI) * arcHeight;

  const scale = interpolate(p, [0.55, 1], [1, 0.45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(p, [0.76, 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dir = basketEntry.x >= startPos.x ? 1 : -1;
  const rotation = Math.sin(t * Math.PI) * 12 * dir;

  return {
    x,
    y: linearY + arcY,
    scale,
    rotation,
    opacity,
    behindBasketRim: p >= 0.65,
  };
}

/**
 * 3. Animasi anggukan ritmis lembut untuk wrapper `SidekickBobo`
 * setiap kali satu buah jatuh terhitung (tanpa mengubah props `SidekickBobo`).
 */
export function calculateCountingNodOffset(
  frame: number,
  triggerFrames: readonly number[],
  fps: number = 30,
): Pick<BoboWrapperMotion, "translateY" | "rotateDeg"> {
  const nodDuration = Math.round(fps * 0.45); // ~14 frame anggukan halus
  let translateY = 0;
  let rotateDeg = 0;

  for (const trigger of triggerFrames) {
    const local = frame - trigger;
    if (local >= 0 && local < nodDuration) {
      const pulse = Math.sin((local / nodDuration) * Math.PI);
      translateY += pulse * 10;
      rotateDeg += -pulse * 4.5;
    }
  }

  return { translateY, rotateDeg };
}

/**
 * 4. Getaran halus lucu untuk wrapper `SidekickBobo` saat perut Bobo bunyi kruyuk
 * (low-stimulation, lembut, tanpa mengubah props dasar `SidekickBobo`).
 */
export function calculateHungryTummyWiggle(
  frame: number,
  startFrame: number,
  endFrame: number,
  fps: number = 30,
): BoboWrapperMotion {
  if (frame < startFrame || frame >= endFrame) {
    return {
      translateX: 0,
      translateY: 0,
      rotateDeg: 0,
      scaleX: 1,
      scaleY: 1,
    };
  }

  const local = frame - startFrame;
  const dur = Math.max(1, endFrame - startFrame);
  const env = interpolate(
    local,
    [0, 6, Math.max(7, dur - 8), dur],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const rumble = Math.sin((local / fps) * Math.PI * 10);
  const gentleSquish = Math.sin((local / fps) * Math.PI * 6);

  return {
    translateX: rumble * 3.5 * env,
    translateY: 0,
    rotateDeg: rumble * 1.8 * env,
    scaleX: 1 + gentleSquish * 0.03 * env,
    scaleY: 1 - gentleSquish * 0.03 * env,
  };
}
