import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, STROKE, TYPOGRAPHY } from "../../design/palette";

export type Ep5EmotionKey = "senang" | "kaget" | "sedih" | "tenang";

const EMOTION_SLOTS: ReadonlyArray<{
  key: Ep5EmotionKey;
  label: string;
  fill: string;
}> = [
  { key: "senang", label: "Senang", fill: PALETTE.environment.sunlightButter },
  { key: "kaget", label: "Kaget", fill: PALETTE.accents.peachApricot },
  { key: "sedih", label: "Sedih", fill: PALETTE.environment.skyBlue },
  { key: "tenang", label: "Tenang", fill: PALETTE.accents.mintGreen },
];

const EmotionMiniFace: React.FC<{
  emotion: Ep5EmotionKey;
  lit: boolean;
}> = ({ emotion, lit }) => {
  const strokeColor = lit ? STROKE.color : PALETTE.neutral.mutedInk;

  return (
    <svg width={32} height={32} viewBox="0 0 32 32" aria-hidden="true">
      {emotion === "senang" && (
        <>
          <path
            d="M 8 13 Q 11 9.5 14 13"
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d="M 18 13 Q 21 9.5 24 13"
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d="M 9.5 18.5 Q 16 25 22.5 18.5"
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </>
      )}
      {emotion === "kaget" && (
        <>
          <circle cx={11} cy={12} r={2.4} fill={strokeColor} />
          <circle cx={21} cy={12} r={2.4} fill={strokeColor} />
          <ellipse
            cx={16}
            cy={21}
            rx={3.2}
            ry={4}
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.4}
          />
        </>
      )}
      {emotion === "sedih" && (
        <>
          <circle cx={11} cy={13} r={2.1} fill={strokeColor} />
          <circle cx={21} cy={13} r={2.1} fill={strokeColor} />
          <path
            d="M 10.5 22 Q 16 17.5 21.5 22"
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </>
      )}
      {emotion === "tenang" && (
        <>
          <path
            d="M 8.5 13 Q 11 15.5 13.5 13"
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <path
            d="M 18.5 13 Q 21 15.5 23.5 13"
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <path
            d="M 11 20 Q 16 23.5 21 20"
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
};

export type EmotionProgressHudProps = {
  /** Jumlah emosi yang sudah dikenalkan (0..4) */
  completedCount: number;
  /** Frame saat slot terbaru menyala untuk animasi spring lembut */
  latestLitAtFrame?: number;
  /** Opacity keseluruhan HUD */
  opacity?: number;
  style?: React.CSSProperties;
};

/**
 * EmotionProgressHud — 4 ikon lingkaran pastel berlabel singkat & simbol ekspresi
 * (Senang, Kaget, Sedih, Tenang) di kanan atas dalam safe-area 10%.
 */
export const EmotionProgressHud: React.FC<EmotionProgressHudProps> = ({
  completedCount,
  latestLitAtFrame = 0,
  opacity = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clampedCount = Math.max(0, Math.min(4, completedCount));

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        backgroundColor: PALETTE.neutral.cloudWhite,
        border: `4px solid ${STROKE.color}`,
        boxShadow: `0 6px 0 ${PALETTE.neutral.warmSand}`,
        borderRadius: 28,
        padding: "8px 14px",
        opacity,
        ...style,
      }}
    >
      {EMOTION_SLOTS.map((slot, idx) => {
        const isLit = idx < clampedCount;
        const isLatest = isLit && idx === clampedCount - 1;

        const pop = isLatest
          ? spring({
              frame: Math.max(0, frame - latestLitAtFrame),
              fps,
              config: { damping: 18, stiffness: 115, mass: 0.9 },
            })
          : 1;

        const scale = isLatest ? interpolate(pop, [0, 1], [0.65, 1]) : 1;

        return (
          <div
            key={slot.key}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              opacity: isLit ? 1 : 0.5,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: "50%",
                backgroundColor: isLit ? slot.fill : PALETTE.neutral.softPaper,
                border: isLit
                  ? `3px solid ${STROKE.color}`
                  : `2.5px dashed ${PALETTE.neutral.warmSand}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxSizing: "border-box",
                transform: `scale(${scale})`,
              }}
            >
              <EmotionMiniFace emotion={slot.key} lit={isLit} />
            </div>
            <span
              style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 12,
                fontWeight: TYPOGRAPHY.weights.bold,
                color: isLit
                  ? PALETTE.neutral.outlineInk
                  : PALETTE.neutral.mutedInk,
                lineHeight: 1,
              }}
            >
              {slot.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
