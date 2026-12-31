import React from "react";
import { AbsoluteFill } from "remotion";
import {
  PALETTE,
  SAFE_AREA,
  STROKE,
  TYPOGRAPHY,
  VIDEO_CONFIG,
  getOutlineProps,
} from "../design/palette";

type SwatchGroup = {
  title: string;
  entries: ReadonlyArray<readonly [string, string]>;
};

const SWATCH_GROUPS: readonly SwatchGroup[] = [
  { title: "Netral & Kanvas", entries: Object.entries(PALETTE.neutral) },
  { title: "Alam & Latar", entries: Object.entries(PALETTE.environment) },
  { title: "Aksen Pastel", entries: Object.entries(PALETTE.accents) },
  { title: "Karakter", entries: Object.entries(PALETTE.character) },
];

const STROKE_SAMPLES: ReadonlyArray<{
  key: keyof typeof STROKE.width;
  label: string;
}> = [
  { key: "background", label: "background" },
  { key: "subtle", label: "subtle" },
  { key: "standard", label: "standard (utama)" },
  { key: "emphasis", label: "emphasis" },
];

/**
 * Komposisi pratinjau statis (tanpa animasi) untuk memverifikasi palet warna pastel,
 * ketebalan garis outline seragam, serta bingkai safe-area 10% pada kanvas 1920x1080.
 */
export const DesignSystemPreview: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.neutral.canvasCream,
        fontFamily: TYPOGRAPHY.fontFamily,
        color: PALETTE.neutral.outlineInk,
      }}
    >
      {/* Panduan visual Safe-Area 10% (TV / YouTube) */}
      <svg
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        viewBox={`0 0 ${VIDEO_CONFIG.width} ${VIDEO_CONFIG.height}`}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <rect
          x={SAFE_AREA.left}
          y={SAFE_AREA.top}
          width={SAFE_AREA.width}
          height={SAFE_AREA.height}
          rx={24}
          fill="none"
          stroke={PALETTE.neutral.warmSand}
          strokeWidth={3}
          strokeDasharray="14 10"
        />
      </svg>

      {/* Label ukuran safe-area di luar bingkai */}
      <div
        style={{
          position: "absolute",
          top: 38,
          left: SAFE_AREA.left,
          right: SAFE_AREA.left,
          display: "flex",
          justifyContent: "space-between",
          fontSize: TYPOGRAPHY.sizes.caption,
          fontWeight: TYPOGRAPHY.weights.semibold,
          color: PALETTE.neutral.mutedInk,
        }}
      >
        <span>
          Kanvas: {VIDEO_CONFIG.width}×{VIDEO_CONFIG.height} (
          {VIDEO_CONFIG.aspectRatio}) · {VIDEO_CONFIG.fps} fps
        </span>
        <span>
          Safe-Area 10%: {SAFE_AREA.width}×{SAFE_AREA.height} px (margin{" "}
          {SAFE_AREA.marginX}×{SAFE_AREA.marginY} px)
        </span>
      </div>

      {/* Konten pratinjau berada di dalam Safe-Area 10% */}
      <div
        style={{
          position: "absolute",
          left: SAFE_AREA.left,
          top: SAFE_AREA.top,
          width: SAFE_AREA.width,
          height: SAFE_AREA.height,
          padding: 40,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderBottom: `2px solid ${PALETTE.neutral.warmSand}`,
            paddingBottom: 18,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 42,
                fontWeight: TYPOGRAPHY.weights.bold,
                lineHeight: 1.1,
              }}
            >
              Panduan Desain Pastel · Low-Stimulation
            </div>
            <div
              style={{
                fontSize: 22,
                color: PALETTE.neutral.mutedInk,
                marginTop: 6,
              }}
            >
              Pratinjau statis palet warna, standar outline SVG, dan safe-area
              10%
            </div>
          </div>

          <div
            style={{
              backgroundColor: PALETTE.neutral.softPaper,
              border: `2px solid ${PALETTE.neutral.warmSand}`,
              borderRadius: 16,
              padding: "10px 20px",
              fontSize: 20,
              fontWeight: TYPOGRAPHY.weights.semibold,
            }}
          >
            src/design/palette.ts
          </div>
        </div>

        {/* Grid Swatch Palet Warna */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
            marginTop: 20,
            marginBottom: 20,
          }}
        >
          {SWATCH_GROUPS.map((group) => (
            <div
              key={group.title}
              style={{
                backgroundColor: PALETTE.neutral.softPaper,
                borderRadius: 20,
                padding: "18px 22px",
                border: `2px solid ${PALETTE.neutral.warmSand}`,
              }}
            >
              <div
                style={{
                  fontSize: 22,
                  fontWeight: TYPOGRAPHY.weights.bold,
                  marginBottom: 14,
                }}
              >
                {group.title}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 12,
                }}
              >
                {group.entries.map(([name, hex]) => (
                  <div
                    key={name}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        height: 46,
                        borderRadius: 12,
                        backgroundColor: hex,
                        border: `2px solid ${PALETTE.neutral.outlineInk}33`,
                      }}
                    />
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: TYPOGRAPHY.weights.bold,
                        lineHeight: 1.2,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {name}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: PALETTE.neutral.mutedInk,
                        fontFamily: "monospace",
                      }}
                    >
                      {hex}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Standar Ketebalan Garis Outline */}
        <div
          style={{
            backgroundColor: PALETTE.neutral.softPaper,
            borderRadius: 20,
            padding: "18px 26px",
            border: `2px solid ${PALETTE.neutral.warmSand}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 22,
                fontWeight: TYPOGRAPHY.weights.bold,
              }}
            >
              Standar Garis Outline SVG
            </div>
            <div
              style={{
                fontSize: 16,
                color: PALETTE.neutral.mutedInk,
                marginTop: 4,
              }}
            >
              Warna: {STROKE.color} · lineCap: {STROKE.lineCap} · lineJoin:{" "}
              {STROKE.lineJoin}
            </div>
          </div>

          <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
            {STROKE_SAMPLES.map((sample) => (
              <div
                key={sample.key}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <svg width={120} height={44} viewBox="0 0 120 44">
                  <rect
                    x={14}
                    y={8}
                    width={92}
                    height={28}
                    rx={14}
                    fill={PALETTE.accents.butterYellow}
                    {...getOutlineProps(sample.key)}
                  />
                </svg>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: TYPOGRAPHY.weights.semibold,
                  }}
                >
                  {sample.label} ({STROKE.width[sample.key]}px)
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
