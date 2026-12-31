import React from "react";
import { AbsoluteFill } from "remotion";
import {
  HostMila,
  type HostMilaProps,
} from "../assets/characters/HostMila";
import {
  SidekickBobo,
  type SidekickBoboProps,
} from "../assets/characters/SidekickBobo";
import { PALETTE, TYPOGRAPHY } from "../design/palette";

type MilaCardItem = {
  label: string;
  sublabel: string;
  props: HostMilaProps;
};

type BoboCardItem = {
  label: string;
  sublabel: string;
  props: SidekickBoboProps;
};

const MILA_ROW_1: readonly MilaCardItem[] = [
  {
    label: "happy",
    sublabel: "expression",
    props: { expression: "happy", mouthState: "closed", handPose: "idle" },
  },
  {
    label: "curious",
    sublabel: "expression",
    props: { expression: "curious", mouthState: "closed", handPose: "idle" },
  },
  {
    label: "proud",
    sublabel: "expression",
    props: { expression: "proud", mouthState: "closed", handPose: "idle" },
  },
  {
    label: "surprised",
    sublabel: "expression",
    props: { expression: "surprised", mouthState: "openSmall", handPose: "idle" },
  },
  {
    label: "isBlinking: true",
    sublabel: "blink",
    props: {
      expression: "happy",
      mouthState: "closed",
      isBlinking: true,
      handPose: "idle",
    },
  },
];

const MILA_ROW_2: readonly MilaCardItem[] = [
  {
    label: "closed",
    sublabel: "mouthState",
    props: { expression: "happy", mouthState: "closed", handPose: "idle" },
  },
  {
    label: "openSmall",
    sublabel: "mouthState",
    props: { expression: "happy", mouthState: "openSmall", handPose: "idle" },
  },
  {
    label: "openWide",
    sublabel: "mouthState",
    props: { expression: "happy", mouthState: "openWide", handPose: "idle" },
  },
  {
    label: "idle",
    sublabel: "handPose",
    props: { expression: "happy", mouthState: "closed", handPose: "idle" },
  },
  {
    label: "wave",
    sublabel: "handPose",
    props: { expression: "happy", mouthState: "openSmall", handPose: "wave" },
  },
  {
    label: "point",
    sublabel: "handPose",
    props: { expression: "curious", mouthState: "closed", handPose: "point" },
  },
];

const BOBO_ROW_1: readonly BoboCardItem[] = [
  {
    label: "happy",
    sublabel: "expression",
    props: { expression: "happy", bodyPose: "idle" },
  },
  {
    label: "curious",
    sublabel: "expression",
    props: { expression: "curious", bodyPose: "idle" },
  },
  {
    label: "surprised",
    sublabel: "expression",
    props: { expression: "surprised", bodyPose: "idle" },
  },
  {
    label: "sad",
    sublabel: "expression",
    props: { expression: "sad", bodyPose: "idle" },
  },
  {
    label: "laughing",
    sublabel: "expression",
    props: { expression: "laughing", bodyPose: "idle" },
  },
];

const BOBO_ROW_2: readonly BoboCardItem[] = [
  {
    label: "isBlinking: true",
    sublabel: "blink",
    props: { expression: "happy", isBlinking: true, bodyPose: "idle" },
  },
  {
    label: "idle",
    sublabel: "bodyPose",
    props: { expression: "happy", bodyPose: "idle" },
  },
  {
    label: "peek",
    sublabel: "bodyPose",
    props: { expression: "curious", bodyPose: "peek" },
  },
  {
    label: "jump",
    sublabel: "bodyPose",
    props: { expression: "laughing", bodyPose: "jump" },
  },
  {
    label: "clap",
    sublabel: "bodyPose",
    props: { expression: "happy", bodyPose: "clap" },
  },
];

const VariantCard: React.FC<{
  label: string;
  sublabel: string;
  children: React.ReactNode;
}> = ({ label, sublabel, children }) => (
  <div
    style={{
      backgroundColor: PALETTE.neutral.canvasCream,
      border: `2px solid ${PALETTE.neutral.warmSand}`,
      borderRadius: 16,
      padding: "8px 8px 10px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "space-between",
      height: 178,
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {children}
    </div>
    <div style={{ textAlign: "center", lineHeight: 1.15 }}>
      <div
        style={{
          fontSize: 15,
          fontWeight: TYPOGRAPHY.weights.bold,
          color: PALETTE.neutral.outlineInk,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 11,
          fontWeight: TYPOGRAPHY.weights.semibold,
          color: PALETTE.neutral.mutedInk,
        }}
      >
        {sublabel}
      </div>
    </div>
  </div>
);

/**
 * Komposisi pratinjau statis untuk meninjau karakter HostMila & SidekickBobo
 * berdampingan (perbandingan skala) beserta seluruh variasi ekspresi dan posenya.
 */
export const PreviewCharacters: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.neutral.canvasCream,
        fontFamily: TYPOGRAPHY.fontFamily,
        color: PALETTE.neutral.outlineInk,
        padding: 44,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      {/* Header Sheet */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `2px solid ${PALETTE.neutral.warmSand}`,
          paddingBottom: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <span style={{ fontSize: 34, fontWeight: TYPOGRAPHY.weights.bold }}>
            Character Model Sheet · HostMila &amp; SidekickBobo
          </span>
          <span
            style={{
              fontSize: 18,
              color: PALETTE.neutral.mutedInk,
              fontWeight: TYPOGRAPHY.weights.semibold,
            }}
          >
            Pastel · Low-Stimulation · 100% src/design/palette.ts
          </span>
        </div>
        <div
          style={{
            backgroundColor: PALETTE.neutral.softPaper,
            border: `2px solid ${PALETTE.neutral.warmSand}`,
            borderRadius: 12,
            padding: "6px 14px",
            fontSize: 16,
            fontWeight: TYPOGRAPHY.weights.semibold,
            color: PALETTE.neutral.mutedInk,
          }}
        >
          1920×1080 · 30 fps · Preview Statis
        </div>
      </div>

      {/* Konten Utama: Kiri (Hero Berdampingan) + Kanan (Grid Semua Variasi) */}
      <div style={{ display: "flex", gap: 22, flex: 1, minHeight: 0 }}>
        {/* Panel Kiri: Perbandingan Skala Berdampingan */}
        <div
          style={{
            width: 500,
            backgroundColor: PALETTE.neutral.softPaper,
            border: `2px solid ${PALETTE.neutral.warmSand}`,
            borderRadius: 24,
            padding: 22,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: TYPOGRAPHY.weights.bold }}>
              Perbandingan Skala Berdampingan
            </div>
            <div
              style={{
                fontSize: 15,
                color: PALETTE.neutral.mutedInk,
                marginTop: 2,
              }}
            >
              Mila (kakak pra-sekolah) &amp; Bobo (anak beruang kecil)
            </div>
          </div>

          {/* Panggung Mini Pastel */}
          <div
            style={{
              position: "relative",
              flex: 1,
              marginTop: 16,
              marginBottom: 16,
              borderRadius: 20,
              backgroundColor: PALETTE.environment.skyHorizon,
              border: `2px solid ${PALETTE.neutral.warmSand}`,
              overflow: "hidden",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 38,
            }}
          >
            {/* Lantai padang rumput lembut */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 118,
                backgroundColor: PALETTE.environment.meadowGreen,
                borderTop: `3px solid ${PALETTE.environment.leafSage}`,
              }}
            />

            {/* Awan lembut di latar belakang */}
            <svg
              width={456}
              height={160}
              viewBox="0 0 456 160"
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <g fill={PALETTE.neutral.cloudWhite} opacity={0.9}>
                <circle cx={88} cy={66} r={26} />
                <circle cx={116} cy={56} r={32} />
                <circle cx={148} cy={68} r={24} />
                <rect x={86} y={66} width={64} height={26} rx={13} />
              </g>
              <g fill={PALETTE.neutral.cloudWhite} opacity={0.8}>
                <circle cx={332} cy={88} r={20} />
                <circle cx={356} cy={80} r={26} />
                <circle cx={382} cy={90} r={18} />
                <rect x={330} y={88} width={54} height={20} rx={10} />
              </g>
              {/* Matahari pastel lembut */}
              <circle
                cx={392}
                cy={46}
                r={26}
                fill={PALETTE.environment.sunlightButter}
              />
            </svg>

            {/* Karakter Mila & Bobo berdiri berdampingan */}
            <div
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                gap: 0,
              }}
            >
              <div style={{ marginRight: -34 }}>
                <HostMila
                  expression="happy"
                  mouthState="openSmall"
                  handPose="wave"
                  width={296}
                  height={349}
                />
              </div>
              <div style={{ marginBottom: 4 }}>
                <SidekickBobo
                  expression="happy"
                  bodyPose="idle"
                  width={206}
                  height={212}
                />
              </div>
            </div>
          </div>

          {/* Info Layer SVG */}
          <div
            style={{
              backgroundColor: PALETTE.neutral.canvasCream,
              border: `2px solid ${PALETTE.neutral.warmSand}`,
              borderRadius: 16,
              padding: "12px 16px",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              fontSize: 13,
            }}
          >
            <div>
              <strong>HostMila</strong>{" "}
              <span style={{ color: PALETTE.neutral.mutedInk }}>
                (&lt;g&gt;: badan, tangan-kiri, tangan-kanan, kepala, rambut,
                mata, mulut)
              </span>
            </div>
            <div>
              <strong>SidekickBobo</strong>{" "}
              <span style={{ color: PALETTE.neutral.mutedInk }}>
                (&lt;g&gt;: kaki, badan, tangan, telinga, kepala, mata,
                mulut-moncong)
              </span>
            </div>
          </div>
        </div>

        {/* Panel Kanan: Grid Semua Variasi Mila & Bobo */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 18,
            minWidth: 0,
          }}
        >
          {/* Grid HostMila */}
          <div
            style={{
              flex: 1,
              backgroundColor: PALETTE.neutral.softPaper,
              border: `2px solid ${PALETTE.neutral.warmSand}`,
              borderRadius: 24,
              padding: "16px 20px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <span
                style={{ fontSize: 21, fontWeight: TYPOGRAPHY.weights.bold }}
              >
                HostMila — Ekspresi, Mulut, Kedip &amp; Pose Tangan
              </span>
              <span
                style={{
                  fontSize: 14,
                  color: PALETTE.neutral.mutedInk,
                  fontWeight: TYPOGRAPHY.weights.semibold,
                }}
              >
                src/assets/characters/HostMila.tsx
              </span>
            </div>

            {/* Baris 1 Mila: 4 Ekspresi + Blink */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: 12,
              }}
            >
              {MILA_ROW_1.map((item) => (
                <VariantCard
                  key={`mila-r1-${item.label}`}
                  label={item.label}
                  sublabel={item.sublabel}
                >
                  <HostMila {...item.props} width={114} height={134} />
                </VariantCard>
              ))}
            </div>

            {/* Baris 2 Mila: 3 MouthState + 3 HandPose */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(6, 1fr)",
                gap: 12,
              }}
            >
              {MILA_ROW_2.map((item) => (
                <VariantCard
                  key={`mila-r2-${item.sublabel}-${item.label}`}
                  label={item.label}
                  sublabel={item.sublabel}
                >
                  <HostMila {...item.props} width={114} height={134} />
                </VariantCard>
              ))}
            </div>
          </div>

          {/* Grid SidekickBobo */}
          <div
            style={{
              flex: 1,
              backgroundColor: PALETTE.neutral.softPaper,
              border: `2px solid ${PALETTE.neutral.warmSand}`,
              borderRadius: 24,
              padding: "16px 20px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <span
                style={{ fontSize: 21, fontWeight: TYPOGRAPHY.weights.bold }}
              >
                SidekickBobo — Ekspresi, Kedip &amp; Pose Badan
              </span>
              <span
                style={{
                  fontSize: 14,
                  color: PALETTE.neutral.mutedInk,
                  fontWeight: TYPOGRAPHY.weights.semibold,
                }}
              >
                src/assets/characters/SidekickBobo.tsx
              </span>
            </div>

            {/* Baris 1 Bobo: 5 Ekspresi */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: 12,
              }}
            >
              {BOBO_ROW_1.map((item) => (
                <VariantCard
                  key={`bobo-r1-${item.label}`}
                  label={item.label}
                  sublabel={item.sublabel}
                >
                  <SidekickBobo {...item.props} width={128} height={131} />
                </VariantCard>
              ))}
            </div>

            {/* Baris 2 Bobo: Blink + 4 Pose Badan */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: 12,
              }}
            >
              {BOBO_ROW_2.map((item) => (
                <VariantCard
                  key={`bobo-r2-${item.label}`}
                  label={item.label}
                  sublabel={item.sublabel}
                >
                  <SidekickBobo {...item.props} width={128} height={131} />
                </VariantCard>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
