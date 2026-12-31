import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, STROKE } from "../../design/palette";

export type SoundWaveCueProps = {
  /** Frame lokal sejak indikator mulai muncul */
  localFrame?: number;
  /** Durasi total tampilan indikator untuk fade-out halus di akhir */
  durationInFrames?: number;
  /** Warna aksen gelombang utama (default biru pastel lembut) */
  accentColor?: string;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
};

/**
 * SoundWaveCue — Indikator visual gelombang suara pastel berdenyut pelan
 * yang muncul di atas kotak kejutan selama jeda interaktif 3 detik.
 * Dirancang low-stimulation: gerakan lambat, halus, tanpa kilatan cepat.
 */
export const SoundWaveCue: React.FC<SoundWaveCueProps> = ({
  localFrame,
  durationInFrames = 90,
  accentColor = PALETTE.accents.powderBlue,
  width = 240,
  height = 110,
  style,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = localFrame ?? globalFrame;

  const enterProgress = spring({
    frame: f,
    fps,
    config: { damping: 22, stiffness: 100, mass: 1 },
  });

  const fadeOut = interpolate(
    f,
    [Math.max(0, durationInFrames - 15), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Denyut pelan 0.65 Hz agar terasa hidup namun sangat menenangkan
  const slowPulse = Math.sin((f / fps) * Math.PI * 1.3);
  const innerOpacity = interpolate(slowPulse, [-1, 1], [0.55, 0.95]);
  const outerPulse = Math.sin(((f - 10) / fps) * Math.PI * 1.3);
  const outerOpacity = interpolate(outerPulse, [-1, 1], [0.25, 0.72]);
  const noteFloatY = Math.sin((f / fps) * Math.PI * 1.1) * 4;

  const scale = interpolate(enterProgress, [0, 1], [0.82, 1]);
  const opacity = enterProgress * fadeOut;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 240 110"
        role="img"
        aria-label="Indikator mendengarkan suara"
      >
        {/* Lengkung gelombang kiri (dalam & luar) */}
        <path
          d="M 74 34 Q 56 55 74 76"
          fill="none"
          stroke={accentColor}
          strokeWidth={6}
          strokeLinecap={STROKE.lineCap}
          opacity={innerOpacity}
        />
        <path
          d="M 52 22 Q 26 55 52 88"
          fill="none"
          stroke={PALETTE.accents.mintGreen}
          strokeWidth={5}
          strokeLinecap={STROKE.lineCap}
          opacity={outerOpacity}
        />

        {/* Lengkung gelombang kanan (dalam & luar) */}
        <path
          d="M 166 34 Q 184 55 166 76"
          fill="none"
          stroke={accentColor}
          strokeWidth={6}
          strokeLinecap={STROKE.lineCap}
          opacity={innerOpacity}
        />
        <path
          d="M 188 22 Q 214 55 188 88"
          fill="none"
          stroke={PALETTE.accents.mintGreen}
          strokeWidth={5}
          strokeLinecap={STROKE.lineCap}
          opacity={outerOpacity}
        />

        {/* Medali not musik bulat lembut di tengah */}
        <g transform={`translate(0, ${noteFloatY})`}>
          <circle
            cx={120}
            cy={55}
            r={30}
            fill={PALETTE.neutral.cloudWhite}
            stroke={STROKE.color}
            strokeWidth={4}
          />
          {/* Ikon not musik bulat sederhana ramah balita */}
          <path
            d="M 116 64 L 116 42 L 134 38 L 134 58"
            fill="none"
            stroke={STROKE.color}
            strokeWidth={4.5}
            strokeLinecap={STROKE.lineCap}
            strokeLinejoin={STROKE.lineJoin}
          />
          <circle cx={111} cy={64} r={6.5} fill={PALETTE.accents.coralRose} />
          <circle cx={129} cy={59} r={6.5} fill={PALETTE.accents.butterYellow} />
        </g>
      </svg>
    </div>
  );
};
