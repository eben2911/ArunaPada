import { useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Pola interval kedipan mata deterministik (dalam detik) agar terasa natural
 * di rentang 3–4 detik tanpa mengandalkan Math.random() yang non-deterministik.
 */
const BLINK_INTERVALS_SECONDS = [3.2, 3.8, 3.4, 4.0, 3.5, 3.7] as const;
const BLINK_DURATION_SECONDS = 0.16; // ~5 frame pada 30 fps (kedipan lembut)

/**
 * Mengembalikan true jika karakter sedang berkedip pada frame tertentu.
 * Gunakan `seedOffset` berbeda untuk tiap karakter (mis. Mila=0, Bobo=47)
 * agar kedua karakter tidak berkedip pada frame yang persis sama.
 */
export function isAutoBlinking(
  frame: number,
  fps: number = 30,
  seedOffset: number = 0,
): boolean {
  if (frame < 0) {
    return false;
  }

  const blinkDurationFrames = Math.max(3, Math.round(BLINK_DURATION_SECONDS * fps));
  const cycleFrames = BLINK_INTERVALS_SECONDS.map((sec) => Math.round(sec * fps));
  const totalCycleFrames = cycleFrames.reduce((sum, len) => sum + len, 0);

  const shiftedFrame =
    (((frame + Math.round(seedOffset)) % totalCycleFrames) + totalCycleFrames) %
    totalCycleFrames;

  let cursor = 0;
  for (const interval of cycleFrames) {
    const blinkStart = cursor + interval - blinkDurationFrames;
    const blinkEnd = cursor + interval;
    if (shiftedFrame >= blinkStart && shiftedFrame < blinkEnd) {
      return true;
    }
    cursor += interval;
  }

  return false;
}

/**
 * Hook React/Remotion untuk auto-blink deterministik pada karakter.
 */
export function useAutoBlink(seedOffset: number = 0): boolean {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return isAutoBlinking(frame, fps, seedOffset);
}
