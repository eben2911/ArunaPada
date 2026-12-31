import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ParkBg } from "../assets/backgrounds/ParkBg";
import { PlayroomBg } from "../assets/backgrounds/PlayroomBg";
import { HostMila } from "../assets/characters/HostMila";
import { SidekickBobo } from "../assets/characters/SidekickBobo";
import {
  Apple,
  Balloon,
  Banana,
  BeachBall,
  BlueBucket,
  Cat,
  ColorBall,
  Cow,
  Duck,
  Frog,
  GiftBox,
  GreenBush,
  PicnicBasket,
  PlushElephant,
  RubberDuck,
  SoapBubbles,
  Strawberry,
  ToyBox,
  ToyCar,
  Watermelon,
} from "../assets/objects";
import { PALETTE, SAFE_AREA, TYPOGRAPHY, VIDEO_CONFIG } from "../design/palette";

type CatalogItem = {
  name: string;
  propsNote?: string;
  render: () => React.ReactNode;
};

const EP1_ITEMS: readonly CatalogItem[] = [
  {
    name: "GiftBox",
    propsNote: "isOpen: false",
    render: () => <GiftBox isOpen={false} width={116} height={116} />,
  },
  {
    name: "GiftBox",
    propsNote: "isOpen: true",
    render: () => <GiftBox isOpen={true} width={116} height={116} />,
  },
  { name: "Cat", render: () => <Cat width={116} height={116} /> },
  { name: "Duck", render: () => <Duck width={116} height={116} /> },
  { name: "Cow", render: () => <Cow width={120} height={116} /> },
  { name: "Frog", render: () => <Frog width={124} height={114} /> },
];

const EP2_ITEMS: readonly CatalogItem[] = [
  {
    name: "ColorBall",
    propsNote: "red",
    render: () => <ColorBall color="red" width={112} height={112} />,
  },
  {
    name: "ColorBall",
    propsNote: "yellow",
    render: () => <ColorBall color="yellow" width={112} height={112} />,
  },
  {
    name: "ColorBall",
    propsNote: "blue",
    render: () => <ColorBall color="blue" width={112} height={112} />,
  },
  {
    name: "ColorBall",
    propsNote: "green",
    render: () => <ColorBall color="green" width={112} height={112} />,
  },
  { name: "Apple", render: () => <Apple width={108} height={114} /> },
  { name: "RubberDuck", render: () => <RubberDuck width={118} height={112} /> },
  { name: "BlueBucket", render: () => <BlueBucket width={114} height={114} /> },
  { name: "GreenBush", render: () => <GreenBush width={152} height={108} /> },
];

const EP3_ITEMS: readonly CatalogItem[] = [
  {
    name: "ToyBox",
    propsNote: "size: large",
    render: () => <ToyBox size="large" width={144} height={114} />,
  },
  {
    name: "ToyBox",
    propsNote: "size: small",
    render: () => <ToyBox size="small" width={144} height={114} />,
  },
  {
    name: "PlushElephant",
    render: () => <PlushElephant width={124} height={114} />,
  },
  { name: "ToyCar", render: () => <ToyCar width={146} height={106} /> },
  { name: "BeachBall", render: () => <BeachBall width={112} height={112} /> },
];

const EP4_ITEMS: readonly CatalogItem[] = [
  {
    name: "PicnicBasket",
    render: () => <PicnicBasket width={132} height={116} />,
  },
  { name: "Watermelon", render: () => <Watermelon width={136} height={108} /> },
  { name: "Banana", render: () => <Banana width={134} height={112} /> },
  { name: "Strawberry", render: () => <Strawberry width={104} height={114} /> },
];

const EP5_ITEMS: readonly CatalogItem[] = [
  {
    name: "Balloon",
    propsNote: "state: intact",
    render: () => <Balloon state="intact" width={90} height={116} />,
  },
  {
    name: "Balloon",
    propsNote: "state: popped",
    render: () => <Balloon state="popped" width={90} height={116} />,
  },
  {
    name: "SoapBubbles",
    render: () => <SoapBubbles width={114} height={114} />,
  },
];

const StageOverlay: React.FC<{ title: string; subtitle: string }> = ({
  title,
  subtitle,
}) => (
  <>
    {/* Garis bantu Safe-Area 10% sangat halus untuk verifikasi tata letak TV/YouTube */}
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
        rx={20}
        fill="none"
        stroke={PALETTE.neutral.outlineInk}
        strokeWidth={2}
        strokeDasharray="12 10"
        opacity={0.22}
      />
    </svg>

    {/* Label info pratinjau di pojok kiri atas */}
    <div
      style={{
        position: "absolute",
        top: 28,
        left: 36,
        backgroundColor: PALETTE.neutral.canvasCream,
        border: `2px solid ${PALETTE.neutral.warmSand}`,
        borderRadius: 16,
        padding: "10px 20px",
        fontFamily: TYPOGRAPHY.fontFamily,
        color: PALETTE.neutral.outlineInk,
        display: "flex",
        alignItems: "baseline",
        gap: 14,
      }}
    >
      <span style={{ fontSize: 22, fontWeight: TYPOGRAPHY.weights.bold }}>
        {title}
      </span>
      <span
        style={{
          fontSize: 16,
          fontWeight: TYPOGRAPHY.weights.semibold,
          color: PALETTE.neutral.mutedInk,
        }}
      >
        {subtitle}
      </span>
    </div>
  </>
);

/**
 * Mila & Bobo dalam proporsi skala asli untuk episode 1920x1080.
 * Kaki menapak di lantai/karpet pada area bawah-tengah yang aman (safe-area 10%),
 * menyisakan ruang lapang di samping/tengah untuk objek episode.
 */
const CharactersAtScale: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 122,
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "center",
      gap: 28,
    }}
  >
    <HostMila
      expression="happy"
      mouthState="openSmall"
      handPose="wave"
      width={442}
      height={520}
    />
    <div style={{ marginBottom: 4 }}>
      <SidekickBobo
        expression="happy"
        bodyPose="idle"
        width={302}
        height={310}
      />
    </div>
  </div>
);

const ObjectCard: React.FC<{ item: CatalogItem }> = ({ item }) => (
  <div
    style={{
      backgroundColor: PALETTE.neutral.canvasCream,
      border: `2px solid ${PALETTE.neutral.warmSand}`,
      borderRadius: 14,
      padding: "6px 6px 8px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "space-between",
      height: 162,
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {item.render()}
    </div>
    <div style={{ textAlign: "center", lineHeight: 1.15 }}>
      <div
        style={{
          fontSize: 15,
          fontWeight: TYPOGRAPHY.weights.bold,
          color: PALETTE.neutral.outlineInk,
        }}
      >
        {item.name}
      </div>
      {item.propsNote && (
        <div
          style={{
            fontSize: 11,
            fontWeight: TYPOGRAPHY.weights.semibold,
            color: PALETTE.neutral.mutedInk,
          }}
        >
          {item.propsNote}
        </div>
      )}
    </div>
  </div>
);

const EpisodeSection: React.FC<{
  title: string;
  note?: string;
  items: readonly CatalogItem[];
  flex?: number;
}> = ({ title, note, items, flex }) => (
  <div
    style={{
      flex,
      backgroundColor: PALETTE.neutral.softPaper,
      border: `2px solid ${PALETTE.neutral.warmSand}`,
      borderRadius: 18,
      padding: "10px 14px 12px",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      gap: 8,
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
        style={{
          fontSize: 18,
          fontWeight: TYPOGRAPHY.weights.bold,
          color: PALETTE.neutral.outlineInk,
        }}
      >
        {title}
      </span>
      {note && (
        <span
          style={{
            fontSize: 13,
            fontWeight: TYPOGRAPHY.weights.semibold,
            color: PALETTE.neutral.mutedInk,
          }}
        >
          {note}
        </span>
      )}
    </div>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${items.length}, 1fr)`,
        gap: 10,
      }}
    >
      {items.map((item, idx) => (
        <ObjectCard key={`${item.name}-${idx}`} item={item} />
      ))}
    </div>
  </div>
);

const ObjectsCatalogGrid: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: PALETTE.neutral.canvasCream,
      fontFamily: TYPOGRAPHY.fontFamily,
      color: PALETTE.neutral.outlineInk,
      padding: "28px 38px 32px",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      gap: 12,
    }}
  >
    {/* Header Katalog */}
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: `2px solid ${PALETTE.neutral.warmSand}`,
        paddingBottom: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <span style={{ fontSize: 30, fontWeight: TYPOGRAPHY.weights.bold }}>
          Katalog Objek Episode 1–5
        </span>
        <span
          style={{
            fontSize: 16,
            fontWeight: TYPOGRAPHY.weights.semibold,
            color: PALETTE.neutral.mutedInk,
          }}
        >
          src/assets/objects/ · Pastel Low-Stimulation · 100% palette.ts
        </span>
      </div>
      <div
        style={{
          backgroundColor: PALETTE.neutral.softPaper,
          border: `2px solid ${PALETTE.neutral.warmSand}`,
          borderRadius: 12,
          padding: "5px 14px",
          fontSize: 15,
          fontWeight: TYPOGRAPHY.weights.semibold,
          color: PALETTE.neutral.mutedInk,
        }}
      >
        Frame 60–89 · 20 Komponen (26 Variasi)
      </div>
    </div>

    {/* Baris 1: Episode 1 */}
    <EpisodeSection
      title="Episode 1 · Suara Hewan"
      note="GiftBox (closed & open), Cat, Duck, Cow, Frog"
      items={EP1_ITEMS}
    />

    {/* Baris 2: Episode 2 */}
    <EpisodeSection
      title="Episode 2 · Bola Warna"
      note="ColorBall (4 warna), Apple, RubberDuck, BlueBucket, GreenBush"
      items={EP2_ITEMS}
    />

    {/* Baris 3: Episode 3 */}
    <EpisodeSection
      title="Episode 3 · Besar & Kecil"
      note="ToyBox (large & small), PlushElephant, ToyCar, BeachBall · (reuse RubberDuck)"
      items={EP3_ITEMS}
    />

    {/* Baris 4: Episode 4 & Episode 5 berdampingan */}
    <div style={{ display: "flex", gap: 14 }}>
      <EpisodeSection
        title="Episode 4 · Berhitung Buah"
        note="reuse Apple"
        items={EP4_ITEMS}
        flex={4}
      />
      <EpisodeSection
        title="Episode 5 · Emosi"
        note="Balloon (2 state) & SoapBubbles"
        items={EP5_ITEMS}
        flex={3}
      />
    </div>
  </AbsoluteFill>
);

/**
 * PreviewAssets — Komposisi katalog 90 frame (30 fps):
 * - Frame 0–29: PlayroomBg + Mila & Bobo skala asli
 * - Frame 30–59: ParkBg + Mila & Bobo skala asli
 * - Frame 60–89: Grid katalog seluruh objek Episode 1–5
 */
export const PreviewAssets: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={30}>
        <AbsoluteFill>
          <PlayroomBg />
          <CharactersAtScale />
          <StageOverlay
            title="Frame 0–29 · PlayroomBg"
            subtitle="Ruang bermain pastel + skala asli Mila & Bobo (bingkai putus = Safe-Area 10%)"
          />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={30} durationInFrames={30}>
        <AbsoluteFill>
          <ParkBg />
          <CharactersAtScale />
          <StageOverlay
            title="Frame 30–59 · ParkBg"
            subtitle="Taman pastel + skala asli Mila & Bobo (bingkai putus = Safe-Area 10%)"
          />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={60} durationInFrames={30}>
        <ObjectsCatalogGrid />
      </Sequence>
    </AbsoluteFill>
  );
};
