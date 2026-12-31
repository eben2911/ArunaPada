import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, STROKE, TYPOGRAPHY } from "../../design/palette";

export type CountNumberPopProps = {
  /** Angka hitungan yang ditampilkan (1..4) */
  number: number;
  /** Frame lokal sejak angka ini muncul */
  localFrame?: number;
  /** Durasi total tampilan angka ini (untuk fade-out lembut) */
  durationInFrames?: number;
  /** Warna aksen pastel bayangan/lingkaran lembut */
  accentColor?: string;
  style?: React.CSSProperties;
};

/**
 * CountNumberPop — Angka besar bulat ramah balita (1, 2, 3, atau 4)
 * dengan outline lembut yang memantul pelan di atas keranjang saat berhitung.
 */
export const CountNumberPop: React.FC<CountNumberPopProps> = ({
  number,
  localFrame,
  durationInFrames = 36,
  accentColor = PALETTE.accents.butterYellow,
  style,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, localFrame ?? globalFrame);

  const enter = spring({
    frame: f,
    fps,
    config: { damping: 16, stiffness: 130, mass: 0.85 },
  });

  const fadeOut = interpolate(
    f,
    [Math.max(0, durationInFrames - 10), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const scale = interpolate(enter, [0, 1], [0.55, 1]);
  const translateY = interpolate(enter, [0, 1], [28, 0]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 126,
        height: 126,
        borderRadius: "50%",
        backgroundColor: PALETTE.neutral.cloudWhite,
        border: `5px solid ${STROKE.color}`,
        boxShadow: `0 8px 0 ${accentColor}`,
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize: 80,
        fontWeight: TYPOGRAPHY.weights.bold,
        lineHeight: 1,
        color: PALETTE.neutral.outlineInk,
        opacity: enter * fadeOut,
        transform: `translateY(${translateY}px) scale(${scale})`,
        ...style,
      }}
    >
      {number}
    </div>
  );
};
