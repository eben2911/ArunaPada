import React from "react";
import { AbsoluteFill } from "remotion";
import { PlayroomBg } from "../../assets/backgrounds/PlayroomBg";
import { BRAND_PALETTE } from "../../design/brandTheme";
import { PALETTE, VIDEO_CONFIG } from "../../design/palette";

export type WarmRoomMood = "playroom" | "sunlitMorning" | "cozyCorner";

export type WarmPlayroomBackdropProps = {
  /** Nuansa pencahayaan lembut ruangan pastel hangat */
  mood?: WarmRoomMood;
};

/**
 * WarmPlayroomBackdrop — Latar ruangan pastel hangat global untuk Season 2.
 * Membangun konsistensi visual ruang bermain Mila & Bobo dari Season 1
 * dengan pendaran fajar lembut yang menjaga tengah layar tetap lapang & tenang.
 */
export const WarmPlayroomBackdrop: React.FC<WarmPlayroomBackdropProps> = ({
  mood = "playroom",
}) => {
  const glowColor =
    mood === "sunlitMorning"
      ? BRAND_PALETTE.butterSun
      : mood === "cozyCorner"
        ? BRAND_PALETTE.peachDawn
        : BRAND_PALETTE.support.dawnGlow;

  const glowOpacity =
    mood === "sunlitMorning" ? 0.24 : mood === "cozyCorner" ? 0.16 : 0.18;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.neutral.canvasCream }}>
      <PlayroomBg width={VIDEO_CONFIG.width} height={VIDEO_CONFIG.height} />

      {/* Pendaran pastel fajar sangat halus agar suasana ruangan terasa hangat & ramah mata */}
      <svg
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        viewBox={`0 0 ${VIDEO_CONFIG.width} ${VIDEO_CONFIG.height}`}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`s2-room-glow-${mood}`} cx="50%" cy="38%" r="58%">
            <stop offset="0%" stopColor={glowColor} stopOpacity={glowOpacity} />
            <stop
              offset="72%"
              stopColor={BRAND_PALETTE.morningCream}
              stopOpacity={0.05}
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
          fill={`url(#s2-room-glow-${mood})`}
        />
      </svg>
    </AbsoluteFill>
  );
};
