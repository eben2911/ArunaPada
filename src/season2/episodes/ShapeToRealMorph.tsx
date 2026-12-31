import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { BRAND_PALETTE } from "../../design/brandTheme";
import { S2_SPRING_CONFIG } from "../theme";
import { SvgProp } from "../components/SvgProp";

export type ShapeToRealMorphProps = {
  silhouettePath: string;
  realObjectPath: string;
  shapeType: "circle" | "square" | "triangle" | "rectangle";
  phase: "silhouette" | "highlight" | "real";
  localFrame: number;
  accentColor: string;
  size?: number;
};

/**
 * ShapeToRealMorph — Animasi transformasi lembut dari siluet bentuk geometris
 * ke benda nyata dengan stroke highlight berkilau melandai (khusus S2E5).
 */
export const ShapeToRealMorph: React.FC<ShapeToRealMorphProps> = ({
  silhouettePath,
  realObjectPath,
  shapeType,
  phase,
  localFrame,
  accentColor,
  size = 336,
}) => {
  const { fps } = useVideoConfig();
  const isReal = phase === "real";

  const morphSpring = isReal
    ? spring({
        frame: Math.max(0, localFrame),
        fps,
        config: S2_SPRING_CONFIG.slowReveal,
      })
    : 0;

  const silhouetteOpacity = isReal
    ? interpolate(morphSpring, [0, 0.75], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const realOpacity = isReal
    ? interpolate(morphSpring, [0.2, 1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const morphScale = isReal
    ? interpolate(morphSpring, [0, 0.5, 1], [0.94, 1.05, 1])
    : 1 + 0.018 * Math.sin((localFrame / fps) * Math.PI * 1.1);

  // Animasi stroke highlight lembut mengelilingi siluet
  const perimeter = 980;
  const strokeDraw = interpolate(
    localFrame,
    [0, isReal ? 28 : 48],
    [perimeter, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const strokeOpacity = isReal
    ? interpolate(localFrame, [0, 12, 42], [0.9, 0.95, 0.35], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0.78;

  const renderHighlightStroke = () => {
    const common = {
      fill: "none",
      stroke: BRAND_PALETTE.butterSun,
      strokeWidth: 9,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
      strokeDasharray: perimeter,
      strokeDashoffset: strokeDraw,
      opacity: strokeOpacity,
    };

    switch (shapeType) {
      case "circle":
        return <circle cx={160} cy={160} r={134} {...common} />;
      case "square":
        return <rect x={30} y={30} width={260} height={260} rx={38} {...common} />;
      case "triangle":
        return (
          <path
            d="M 160 26 L 290 276 Q 294 286 282 286 L 38 286 Q 26 286 30 276 Z"
            {...common}
          />
        );
      case "rectangle":
        return <rect x={16} y={56} width={288} height={208} rx={32} {...common} />;
    }
  };

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${morphScale})`,
      }}
    >
      {/* Siluet bentuk awal */}
      {silhouetteOpacity > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: silhouetteOpacity }}>
          <SvgProp
            publicPath={silhouettePath}
            width={size}
            height={size}
            localFrame={isReal ? 30 : localFrame}
            glowColor={accentColor}
          />
        </div>
      )}

      {/* Benda nyata hasil transformasi */}
      {realOpacity > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: realOpacity }}>
          <SvgProp
            publicPath={realObjectPath}
            width={size}
            height={size}
            localFrame={30}
            glowColor={accentColor}
          />
        </div>
      )}

      {/* Garis stroke highlight lembut yang menelusuri bentuk */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 320 320"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        aria-hidden="true"
      >
        {renderHighlightStroke()}
      </svg>
    </div>
  );
};
