import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  SidekickBobo,
  type BoboBodyPose,
  type BoboExpression,
} from "../../assets/characters/SidekickBobo";
import { useAutoBlink } from "../../components/animations/AutoBlink";
import { BRAND_PALETTE } from "../../design/brandTheme";
import type {
  S2BodyHighlight,
  S2CharacterAction,
  S2CharacterExpression,
  S2MirrorSubPose,
} from "./MilaRig";

export type BoboRigProps = {
  expression?: S2CharacterExpression;
  action?: S2CharacterAction;
  mirrorSubPose?: S2MirrorSubPose;
  /** Arah hadap ('right' normal, 'left' pantulan cermin) */
  facing?: "right" | "left";
  /** Lingkaran sorotan pastel lembut pada bagian tubuh tertentu (S2E1) */
  highlightPart?: S2BodyHighlight;
  /** Frame lokal aksi */
  actionFrame?: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
};

const BOBO_HIGHLIGHT_SPOTS: Record<
  Exclude<S2BodyHighlight, null>,
  Array<{ leftPct: number; topPct: number; size: number }>
> = {
  eyes: [{ leftPct: 50, topPct: 32, size: 108 }],
  nose: [{ leftPct: 50, topPct: 38, size: 48 }],
  ears: [
    { leftPct: 28, topPct: 16, size: 62 },
    { leftPct: 72, topPct: 16, size: 62 },
  ],
  hands: [
    { leftPct: 26, topPct: 68, size: 64 },
    { leftPct: 74, topPct: 68, size: 64 },
  ],
  feet: [{ leftPct: 50, topPct: 88, size: 122 }],
};

/**
 * BoboRig — Rig karakter sidekick Bobo reusable untuk seluruh Season 2.
 * Membungkus komponen SVG berlapis `SidekickBobo` tanpa mengubah props Season 1,
 * menyediakan seluruh ekspresi (`happy`, `curious`, `calm`, `blink`) serta
 * aksi melandai (`point`, `wave`, `clap`, `nod`, `shakeHead`, `stomp`, `mirrorPose`).
 */
export const BoboRig: React.FC<BoboRigProps> = ({
  expression = "happy",
  action = "idle",
  mirrorSubPose = "slowWave",
  facing = "right",
  highlightPart = null,
  actionFrame,
  width = 296,
  height = 304,
  style,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = actionFrame ?? globalFrame;
  const autoBlink = useAutoBlink(57);

  const isSlowBlinkMirror =
    action === "mirrorPose" &&
    mirrorSubPose === "blinkSlow" &&
    Math.sin((f / fps) * Math.PI * 1.1) > 0.35;

  const isBlinking =
    expression === "blink" || isSlowBlinkMirror || autoBlink;

  const baseExpression: BoboExpression =
    expression === "curious"
      ? "curious"
      : expression === "calm"
        ? "happy"
        : action === "clap"
          ? "laughing"
          : "happy";

  let bodyPose: BoboBodyPose = "idle";
  if (action === "clap") {
    bodyPose = "clap";
  } else if (action === "point" || action === "lookLeftRight") {
    bodyPose = "peek";
  } else if (action === "wave" || action === "pointUp" || action === "stopHand") {
    bodyPose = "jump";
  } else if (action === "mirrorPose") {
    if (mirrorSubPose === "raiseHands") {
      bodyPose = "jump";
    } else if (mirrorSubPose === "touchNose") {
      bodyPose = "peek";
    } else if (mirrorSubPose === "slowWave") {
      bodyPose = "clap";
    }
  }

  const tSec = f / fps;
  const breathY = Math.sin((tSec + 0.4) * Math.PI * 0.9) * 2.5;

  let tx = 0;
  let ty = breathY;
  let rotateDeg = 0;
  let scaleX = 1;
  let scaleY = 1;

  switch (action) {
    case "wave": {
      rotateDeg = Math.sin(tSec * Math.PI * 1.5) * 4.5;
      ty = breathY - Math.abs(Math.sin(tSec * Math.PI * 1.5)) * 5;
      break;
    }
    case "point": {
      rotateDeg = -3.0;
      tx = -6;
      break;
    }
    case "pointUp": {
      rotateDeg = 3.2 + Math.sin(tSec * Math.PI * 0.9) * 1.4;
      ty = breathY - 6;
      scaleY = 1.02;
      break;
    }
    case "lookLeftRight": {
      const look = Math.sin(tSec * Math.PI * 0.75);
      tx = look * 10;
      rotateDeg = look * 5.2;
      break;
    }
    case "stopHand": {
      ty = breathY - 2;
      rotateDeg = 1.5;
      scaleX = 1.02;
      break;
    }
    case "walkSlow": {
      const stride = Math.sin((tSec + 0.25) * Math.PI * 1.35);
      ty = -Math.abs(stride) * 7;
      rotateDeg = stride * 3.0;
      tx = stride * 4;
      break;
    }
    case "breatheCalm": {
      const breath = 0.5 + 0.5 * Math.sin(tSec * Math.PI * 0.55 - Math.PI / 2);
      scaleX = 1 + breath * 0.032;
      scaleY = 1 + breath * 0.035;
      ty = -breath * 4;
      break;
    }
    case "clap": {
      const beat = Math.abs(Math.sin(tSec * Math.PI * 2.0));
      ty = -beat * 7;
      scaleX = 1 + beat * 0.03;
      scaleY = 1 - beat * 0.02;
      break;
    }
    case "nod": {
      const nod = Math.sin(tSec * Math.PI * 1.6);
      ty = nod * 8;
      scaleY = 1 - Math.max(0, nod) * 0.04;
      rotateDeg = nod * 3;
      break;
    }
    case "shakeHead": {
      const shake = Math.sin(tSec * Math.PI * 1.5);
      tx = shake * 10;
      rotateDeg = shake * 5.2;
      break;
    }
    case "stomp": {
      const step = Math.sin(tSec * Math.PI * 1.8);
      ty = Math.abs(step) * -12 + 4;
      rotateDeg = step * 4.5;
      break;
    }
    case "mirrorPose": {
      if (mirrorSubPose === "raiseHands") {
        ty = -4 + Math.sin(tSec * Math.PI * 1.1) * 4;
      } else if (mirrorSubPose === "touchNose") {
        rotateDeg = -Math.sin(tSec * Math.PI * 0.9) * 2.2;
      } else if (mirrorSubPose === "slowWave") {
        rotateDeg = -Math.sin(tSec * Math.PI * 1.0) * 3.5;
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
      <SidekickBobo
        expression={baseExpression}
        isBlinking={isBlinking}
        bodyPose={bodyPose}
        width={width}
        height={height}
      />

      {action === "stomp" && (
        <svg
          width={width}
          height={height}
          viewBox="0 0 300 308"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          <ellipse
            cx={150}
            cy={290}
            rx={68 + Math.abs(Math.sin(tSec * Math.PI * 1.8)) * 20}
            ry={12}
            fill="none"
            stroke={BRAND_PALETTE.softSage}
            strokeWidth={4}
            opacity={0.65}
          />
        </svg>
      )}

      {action === "mirrorPose" && mirrorSubPose === "touchNose" && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "38%",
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

      {highlightPart &&
        BOBO_HIGHLIGHT_SPOTS[highlightPart].map((spot, idx) => (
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
