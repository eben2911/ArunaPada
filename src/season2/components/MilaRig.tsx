import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  HostMila,
  type MilaExpression,
  type MilaHandPose,
  type MilaMouthState,
} from "../../assets/characters/HostMila";
import { useAutoBlink } from "../../components/animations/AutoBlink";
import { BRAND_PALETTE } from "../../design/brandTheme";

export type S2CharacterExpression = "happy" | "curious" | "calm" | "blink";

export type S2CharacterAction =
  | "idle"
  | "point"
  | "pointUp"
  | "wave"
  | "clap"
  | "nod"
  | "shakeHead"
  | "stomp"
  | "mirrorPose"
  | "lookLeftRight"
  | "stopHand"
  | "walkSlow"
  | "breatheCalm";

export type S2MirrorSubPose =
  | "touchNose"
  | "raiseHands"
  | "blinkSlow"
  | "slowWave";

export type S2BodyHighlight = "eyes" | "nose" | "ears" | "hands" | "feet" | null;

export type MilaRigProps = {
  expression?: S2CharacterExpression;
  action?: S2CharacterAction;
  mirrorSubPose?: S2MirrorSubPose;
  mouthState?: MilaMouthState;
  /** Arah hadap karakter ('right' default, 'left' untuk pantulan cermin) */
  facing?: "right" | "left";
  /** Lingkaran sorotan pastel lembut pada bagian tubuh tertentu (S2E1) */
  highlightPart?: S2BodyHighlight;
  /** Frame lokal aksi agar ritme gerak sinkron dengan fase segmen */
  actionFrame?: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
};

const MILA_HIGHLIGHT_SPOTS: Record<
  Exclude<S2BodyHighlight, null>,
  Array<{ leftPct: number; topPct: number; size: number }>
> = {
  eyes: [{ leftPct: 50, topPct: 27, size: 96 }],
  nose: [{ leftPct: 50, topPct: 31, size: 52 }],
  ears: [
    { leftPct: 29, topPct: 28, size: 52 },
    { leftPct: 71, topPct: 28, size: 52 },
  ],
  hands: [
    { leftPct: 29, topPct: 68, size: 68 },
    { leftPct: 76, topPct: 52, size: 68 },
  ],
  feet: [{ leftPct: 50, topPct: 91, size: 118 }],
};

/**
 * MilaRig — Rig karakter host Mila reusable untuk seluruh Season 2.
 * Membungkus komponen SVG berlapis `HostMila` tanpa mengubah props Season 1,
 * menyediakan seluruh ekspresi (`happy`, `curious`, `calm`, `blink`) serta
 * aksi melandai (`point`, `wave`, `clap`, `nod`, `shakeHead`, `stomp`, `mirrorPose`).
 */
export const MilaRig: React.FC<MilaRigProps> = ({
  expression = "happy",
  action = "idle",
  mirrorSubPose = "slowWave",
  mouthState = "closed",
  facing = "right",
  highlightPart = null,
  actionFrame,
  width = 388,
  height = 457,
  style,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = actionFrame ?? globalFrame;
  const autoBlink = useAutoBlink(13);

  // Petakan ekspresi Season 2 ke ekspresi dasar HostMila
  const isSlowBlinkMirror =
    action === "mirrorPose" &&
    mirrorSubPose === "blinkSlow" &&
    Math.sin((f / fps) * Math.PI * 1.1) > 0.35;

  const isBlinking =
    expression === "blink" || isSlowBlinkMirror || autoBlink;

  const baseExpression: MilaExpression =
    expression === "curious"
      ? "curious"
      : expression === "calm"
        ? "proud"
        : "happy";

  // Petakan aksi ke handPose dasar HostMila
  let handPose: MilaHandPose = "idle";
  if (action === "point") {
    handPose = "point";
  } else if (
    action === "wave" ||
    action === "pointUp" ||
    action === "stopHand"
  ) {
    handPose = "wave";
  } else if (action === "mirrorPose") {
    if (mirrorSubPose === "slowWave" || mirrorSubPose === "raiseHands") {
      handPose = "wave";
    } else if (mirrorSubPose === "touchNose") {
      handPose = "point";
    }
  }

  // Hitung transformasi gerak melandai (low-stimulation, frekuensi pelan ramah balita)
  const tSec = f / fps;
  const breathY = Math.sin(tSec * Math.PI * 0.85) * 2.5;

  let tx = 0;
  let ty = breathY;
  let rotateDeg = 0;
  let scaleX = 1;
  let scaleY = 1;

  switch (action) {
    case "wave": {
      rotateDeg = Math.sin(tSec * Math.PI * 1.5) * 2.8;
      ty = breathY - Math.abs(Math.sin(tSec * Math.PI * 1.5)) * 3;
      break;
    }
    case "point": {
      rotateDeg = 2.2 + Math.sin(tSec * Math.PI * 1.1) * 1.2;
      tx = 6;
      break;
    }
    case "pointUp": {
      rotateDeg = -3.2 + Math.sin(tSec * Math.PI * 0.9) * 1.4;
      ty = breathY - 5;
      scaleY = 1.02;
      break;
    }
    case "lookLeftRight": {
      // Menengok kiri pelan -> jeda -> kanan pelan (ramah balita di zebra cross)
      const look = Math.sin(tSec * Math.PI * 0.75);
      tx = look * 10;
      rotateDeg = look * 4.8;
      break;
    }
    case "stopHand": {
      ty = breathY - 2;
      rotateDeg = -1.2;
      scaleX = 1.015;
      break;
    }
    case "walkSlow": {
      const stride = Math.sin(tSec * Math.PI * 1.35);
      ty = -Math.abs(stride) * 6;
      rotateDeg = stride * 2.4;
      tx = stride * 4;
      break;
    }
    case "breatheCalm": {
      const breath = 0.5 + 0.5 * Math.sin(tSec * Math.PI * 0.55 - Math.PI / 2);
      scaleX = 1 + breath * 0.028;
      scaleY = 1 + breath * 0.032;
      ty = -breath * 4;
      break;
    }
    case "clap": {
      const beat = Math.abs(Math.sin(tSec * Math.PI * 2.0));
      ty = -beat * 8;
      scaleX = 1 + beat * 0.025;
      scaleY = 1 - beat * 0.018;
      break;
    }
    case "nod": {
      const nod = Math.sin(tSec * Math.PI * 1.6);
      ty = nod * 7;
      scaleY = 1 - Math.max(0, nod) * 0.03;
      rotateDeg = nod * 2.5;
      break;
    }
    case "shakeHead": {
      const shake = Math.sin(tSec * Math.PI * 1.5);
      tx = shake * 9;
      rotateDeg = shake * 4.5;
      break;
    }
    case "stomp": {
      const step = Math.sin(tSec * Math.PI * 1.8);
      ty = Math.abs(step) * -10 + 4;
      rotateDeg = step * 3.8;
      break;
    }
    case "mirrorPose": {
      if (mirrorSubPose === "raiseHands") {
        ty = -6 + Math.sin(tSec * Math.PI * 1.1) * 4;
        scaleY = 1.02;
      } else if (mirrorSubPose === "touchNose") {
        rotateDeg = Math.sin(tSec * Math.PI * 0.9) * 2.2;
      } else if (mirrorSubPose === "slowWave") {
        rotateDeg = Math.sin(tSec * Math.PI * 1.0) * 3.2;
      }
      break;
    }
    case "idle":
    default:
      break;
  }

  const flipX = facing === "left" ? -1 : 1;
  const pulse = 0.92 + 0.14 * Math.sin(tSec * Math.PI * 1.6);

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        transform: `translate(${tx}px, ${ty}px) rotate(${rotateDeg}deg) scale(${scaleX * flipX}, ${scaleY})`,
        transformOrigin: "center 88%",
        ...style,
      }}
    >
      <HostMila
        expression={baseExpression}
        mouthState={mouthState}
        isBlinking={isBlinking}
        handPose={handPose}
        width={width}
        height={height}
      />

      {/* Indikator gerak halus khusus tepuk tangan / hentak kaki / cermin sentuh hidung */}
      {action === "clap" && (
        <svg
          width={width}
          height={height}
          viewBox="0 0 360 424"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          <g
            stroke={BRAND_PALETTE.peachDawn}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.45 + 0.4 * Math.abs(Math.sin(tSec * Math.PI * 2.0))}
          >
            <line x1={164} y1={246} x2={156} y2={232} />
            <line x1={180} y1={240} x2={180} y2={224} />
            <line x1={196} y1={246} x2={204} y2={232} />
          </g>
        </svg>
      )}

      {action === "stomp" && (
        <svg
          width={width}
          height={height}
          viewBox="0 0 360 424"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          <ellipse
            cx={180}
            cy={404}
            rx={78 + Math.abs(Math.sin(tSec * Math.PI * 1.8)) * 22}
            ry={14}
            fill="none"
            stroke={BRAND_PALETTE.softSage}
            strokeWidth={4}
            opacity={0.65}
          />
        </svg>
      )}

      {action === "stopHand" && (
        <svg
          width={width}
          height={height}
          viewBox="0 0 360 424"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          <circle
            cx={304}
            cy={158}
            r={30 + Math.sin(tSec * Math.PI * 1.1) * 3}
            fill="rgba(232, 157, 147, 0.28)"
            stroke={BRAND_PALETTE.peachDawn}
            strokeWidth={4.5}
          />
          <path
            d="M 294 166 L 294 150 M 301 166 L 301 146 M 308 166 L 308 148 M 314 166 L 314 153"
            stroke={BRAND_PALETTE.cocoaInk}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </svg>
      )}

      {action === "pointUp" && (
        <svg
          width={width}
          height={height}
          viewBox="0 0 360 424"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          <g
            stroke={BRAND_PALETTE.butterSun}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.6 + 0.3 * Math.sin(tSec * Math.PI * 1.2)}
          >
            <path d="M 292 126 L 304 106 L 316 126" fill="none" />
            <line x1={304} y1={108} x2={304} y2={140} />
          </g>
        </svg>
      )}

      {action === "mirrorPose" && mirrorSubPose === "touchNose" && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "31%",
            width: 44,
            height: 44,
            marginLeft: -22,
            marginTop: -22,
            borderRadius: "50%",
            border: `4px dashed ${BRAND_PALETTE.peachDawn}`,
            backgroundColor: "rgba(255, 224, 138, 0.3)",
            transform: `scale(${pulse})`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Sorotan pastel lembut pada bagian tubuh (khusus S2E1-AnggotaTubuh) */}
      {highlightPart &&
        MILA_HIGHLIGHT_SPOTS[highlightPart].map((spot, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: `${spot.leftPct}%`,
              top: `${spot.topPct}%`,
              width: spot.size,
              height: spot.size,
              marginLeft: -spot.size / 2,
              marginTop: -spot.size / 2,
              borderRadius: "50%",
              backgroundColor: "rgba(255, 224, 138, 0.34)",
              border: `4px solid ${BRAND_PALETTE.peachDawn}`,
              transform: `scale(${pulse})`,
              pointerEvents: "none",
            }}
          />
        ))}
    </div>
  );
};
