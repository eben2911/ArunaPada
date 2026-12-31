import type { MilaMouthState } from "../../assets/characters/HostMila";

export type SpeechWindow = {
  startFrame: number;
  endFrame: number;
};

/**
 * Mengubah bentuk mulut Mila secara lembut dan deterministik ketika sedang berbicara.
 * Tempo perubahan mulut ditahan (~5 frame per suku kata) agar halus dan ramah balita.
 */
export function getMouthStateForActiveSpeech(
  localFrame: number,
  durationInFrames: number,
  fps: number = 30,
): MilaMouthState {
  // Tutup mulut sedikit di awal dan akhir klip agar transisi natural
  const edgePadding = Math.min(3, Math.floor(durationInFrames / 6));
  if (
    localFrame < edgePadding ||
    localFrame >= durationInFrames - edgePadding
  ) {
    return "closed";
  }

  // Pola suku kata halus (~6 perubahan/detik pada 30 fps)
  const stepFrames = Math.max(4, Math.round(fps / 6));
  const syllableIndex = Math.floor((localFrame - edgePadding) / stepFrames);

  // Variasi lembut dengan jeda tutup singkat setiap beberapa suku kata
  const pattern: readonly MilaMouthState[] = [
    "openSmall",
    "openWide",
    "openSmall",
    "closed",
    "openSmall",
    "openWide",
    "openSmall",
    "openWide",
    "closed",
  ];

  return pattern[syllableIndex % pattern.length];
}

/**
 * Mengembalikan `MilaMouthState` berdasarkan daftar jendela aktif klip TTS.
 * Otomatis "closed" di luar jendela bicara (termasuk saat jeda interaktif).
 */
export function getSpeakingMouthState(
  frame: number,
  windows: readonly SpeechWindow[],
  fps: number = 30,
): MilaMouthState {
  for (const win of windows) {
    if (frame >= win.startFrame && frame < win.endFrame) {
      return getMouthStateForActiveSpeech(
        frame - win.startFrame,
        win.endFrame - win.startFrame,
        fps,
      );
    }
  }
  return "closed";
}
