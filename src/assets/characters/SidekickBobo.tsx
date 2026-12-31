import React from "react";
import { PALETTE, STROKE, getOutlineProps } from "../../design/palette";

export type BoboExpression =
  | "happy"
  | "curious"
  | "surprised"
  | "sad"
  | "laughing";
export type BoboBodyPose = "idle" | "peek" | "jump" | "clap";

export type SidekickBoboProps = {
  expression?: BoboExpression;
  isBlinking?: boolean;
  bodyPose?: BoboBodyPose;
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * SidekickBobo — Karakter pendamping non-verbal berupa anak beruang kecil menggemaskan.
 * Bentuk bulat empuk tanpa sudut tajam, komunikatif lewat ekspresi dan bahasa tubuh.
 * 100% mengikuti palet warna dan standar garis di src/design/palette.ts.
 */
export const SidekickBobo: React.FC<SidekickBoboProps> = ({
  expression = "happy",
  isBlinking = false,
  bodyPose = "idle",
  width = 300,
  height = 308,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  const poseTransform =
    bodyPose === "jump"
      ? "translate(0, -24)"
      : bodyPose === "peek"
        ? "translate(0, 12) rotate(-6 160 280)"
        : bodyPose === "clap"
          ? "translate(0, -4)"
          : "translate(0, 0)";

  const shadowRx = bodyPose === "jump" ? 48 : bodyPose === "peek" ? 74 : 68;
  const shadowOpacity = bodyPose === "jump" ? 0.4 : 0.65;

  const renderEyebrows = () => {
    switch (expression) {
      case "curious":
        return (
          <>
            <path
              d="M 111 101 Q 124 92 136 100"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            <path
              d="M 184 105 Q 196 101 208 106"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
          </>
        );
      case "surprised":
        return (
          <>
            <path
              d="M 111 98 Q 124 90 137 98"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            <path
              d="M 183 98 Q 196 90 209 98"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
          </>
        );
      case "sad":
        return (
          <>
            <path
              d="M 111 108 Q 123 104 136 98"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            <path
              d="M 184 98 Q 197 104 209 108"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
          </>
        );
      case "laughing":
        return (
          <>
            <path
              d="M 112 100 Q 124 93 136 100"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            <path
              d="M 184 100 Q 196 93 208 100"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
          </>
        );
      case "happy":
      default:
        return (
          <>
            <path
              d="M 113 104 Q 124 99 135 104"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            <path
              d="M 185 104 Q 196 99 207 104"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
          </>
        );
    }
  };

  const renderEyes = () => {
    if (isBlinking) {
      return (
        <>
          <path
            d="M 114 125 Q 125 134 136 125"
            fill="none"
            {...outlineStd}
          />
          <path
            d="M 184 125 Q 195 134 206 125"
            fill="none"
            {...outlineStd}
          />
        </>
      );
    }

    if (expression === "laughing") {
      return (
        <>
          <path
            d="M 113 128 Q 125 114 137 128"
            fill="none"
            {...outlineStd}
          />
          <path
            d="M 183 128 Q 195 114 207 128"
            fill="none"
            {...outlineStd}
          />
        </>
      );
    }

    const r = expression === "surprised" ? 11.5 : 9.5;
    const eyeY = expression === "sad" ? 127 : 124;

    return (
      <>
        <circle cx={125} cy={eyeY} r={r} fill={PALETTE.neutral.outlineInk} />
        <circle
          cx={121.5}
          cy={eyeY - 3.5}
          r={expression === "surprised" ? 4 : 3.4}
          fill={PALETTE.neutral.cloudWhite}
        />
        <circle
          cx={128.5}
          cy={eyeY + 3.5}
          r={1.6}
          fill={PALETTE.neutral.cloudWhite}
        />

        <circle cx={195} cy={eyeY} r={r} fill={PALETTE.neutral.outlineInk} />
        <circle
          cx={191.5}
          cy={eyeY - 3.5}
          r={expression === "surprised" ? 4 : 3.4}
          fill={PALETTE.neutral.cloudWhite}
        />
        <circle
          cx={198.5}
          cy={eyeY + 3.5}
          r={1.6}
          fill={PALETTE.neutral.cloudWhite}
        />
      </>
    );
  };

  const renderMouth = () => {
    switch (expression) {
      case "curious":
        return (
          <>
            <line
              x1={160}
              y1={147}
              x2={160}
              y2={155}
              stroke={STROKE.color}
              strokeWidth={3.5}
              strokeLinecap={STROKE.lineCap}
            />
            <path
              d="M 153 157 Q 160 159 168 153"
              fill="none"
              stroke={STROKE.color}
              strokeWidth={3.5}
              strokeLinecap={STROKE.lineCap}
            />
          </>
        );
      case "surprised":
        return (
          <ellipse
            cx={160}
            cy={158}
            rx={6.5}
            ry={8}
            fill={PALETTE.accents.coralRose}
            {...outlineSubtle}
          />
        );
      case "sad":
        return (
          <>
            <line
              x1={160}
              y1={147}
              x2={160}
              y2={153}
              stroke={STROKE.color}
              strokeWidth={3.5}
              strokeLinecap={STROKE.lineCap}
            />
            <path
              d="M 150 161 Q 160 154 170 161"
              fill="none"
              stroke={STROKE.color}
              strokeWidth={3.5}
              strokeLinecap={STROKE.lineCap}
            />
          </>
        );
      case "laughing":
        return (
          <g>
            <path
              d="M 146 151 Q 160 155 174 151 Q 173 169 160 169 Q 147 169 146 151 Z"
              fill={PALETTE.accents.coralRose}
              {...outlineSubtle}
            />
            <path
              d="M 152 163 Q 160 158 168 163 Q 164 168 160 168 Q 156 168 152 163 Z"
              fill={PALETTE.accents.blushPink}
            />
          </g>
        );
      case "happy":
      default:
        return (
          <>
            <line
              x1={160}
              y1={147}
              x2={160}
              y2={155}
              stroke={STROKE.color}
              strokeWidth={3.5}
              strokeLinecap={STROKE.lineCap}
            />
            <path
              d="M 148 154 Q 154 162 160 155 Q 166 162 172 154"
              fill="none"
              stroke={STROKE.color}
              strokeWidth={3.5}
              strokeLinecap={STROKE.lineCap}
              strokeLinejoin={STROKE.lineJoin}
            />
          </>
        );
    }
  };

  const renderLegs = () => {
    if (bodyPose === "jump") {
      return (
        <g id="kaki">
          {/* Kaki kiri terangkat terbuka ceria */}
          <g transform="translate(120, 290) rotate(24)">
            <ellipse
              cx={0}
              cy={0}
              rx={22}
              ry={18}
              fill={PALETTE.character.skinWarmMedium}
              {...outlineStd}
            />
            <ellipse
              cx={0}
              cy={2}
              rx={11}
              ry={8}
              fill={PALETTE.neutral.cloudWhite}
            />
          </g>
          {/* Kaki kanan terangkat terbuka ceria */}
          <g transform="translate(200, 290) rotate(-24)">
            <ellipse
              cx={0}
              cy={0}
              rx={22}
              ry={18}
              fill={PALETTE.character.skinWarmMedium}
              {...outlineStd}
            />
            <ellipse
              cx={0}
              cy={2}
              rx={11}
              ry={8}
              fill={PALETTE.neutral.cloudWhite}
            />
          </g>
        </g>
      );
    }

    const legXOffset = bodyPose === "peek" ? 6 : 0;

    return (
      <g id="kaki">
        <g transform={`translate(${128 + legXOffset}, 296)`}>
          <ellipse
            cx={0}
            cy={0}
            rx={22}
            ry={17}
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          <ellipse
            cx={0}
            cy={3}
            rx={11}
            ry={7.5}
            fill={PALETTE.neutral.cloudWhite}
          />
        </g>
        <g transform={`translate(${192 - legXOffset}, 296)`}>
          <ellipse
            cx={0}
            cy={0}
            rx={22}
            ry={17}
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          <ellipse
            cx={0}
            cy={3}
            rx={11}
            ry={7.5}
            fill={PALETTE.neutral.cloudWhite}
          />
        </g>
      </g>
    );
  };

  const renderHands = () => {
    if (bodyPose === "jump") {
      return (
        <g id="tangan">
          {/* Tangan kiri terangkat gembira */}
          <ellipse
            cx={86}
            cy={196}
            rx={26}
            ry={16}
            transform="rotate(34 86 196)"
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          {/* Tangan kanan terangkat gembira */}
          <ellipse
            cx={234}
            cy={196}
            rx={26}
            ry={16}
            transform="rotate(-34 234 196)"
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
        </g>
      );
    }

    if (bodyPose === "clap") {
      return (
        <g id="tangan">
          {/* Lengan melengkung ke tengah depan dada untuk tepuk tangan */}
          <ellipse
            cx={128}
            cy={236}
            rx={28}
            ry={16}
            transform="rotate(14 128 236)"
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          <ellipse
            cx={192}
            cy={236}
            rx={28}
            ry={16}
            transform="rotate(-14 192 236)"
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          {/* Garis kecil lembut penanda tepukan */}
          <line
            x1={160}
            y1={206}
            x2={160}
            y2={215}
            stroke={PALETTE.accents.coralRose}
            strokeWidth={4}
            strokeLinecap={STROKE.lineCap}
          />
          <line
            x1={144}
            y1={211}
            x2={150}
            y2={218}
            stroke={PALETTE.accents.coralRose}
            strokeWidth={4}
            strokeLinecap={STROKE.lineCap}
          />
          <line
            x1={176}
            y1={211}
            x2={170}
            y2={218}
            stroke={PALETTE.accents.coralRose}
            strokeWidth={4}
            strokeLinecap={STROKE.lineCap}
          />
        </g>
      );
    }

    if (bodyPose === "peek") {
      return (
        <g id="tangan">
          {/* Kedua cakar empuk terangkat dekat pipi bawah (pose mengintip malu-malu) */}
          <g transform="translate(106, 174) rotate(-20)">
            <ellipse
              cx={0}
              cy={0}
              rx={21}
              ry={16}
              fill={PALETTE.character.skinWarmMedium}
              {...outlineStd}
            />
            <ellipse
              cx={0}
              cy={2}
              rx={10}
              ry={7}
              fill={PALETTE.neutral.cloudWhite}
            />
          </g>
          <g transform="translate(214, 174) rotate(20)">
            <ellipse
              cx={0}
              cy={0}
              rx={21}
              ry={16}
              fill={PALETTE.character.skinWarmMedium}
              {...outlineStd}
            />
            <ellipse
              cx={0}
              cy={2}
              rx={10}
              ry={7}
              fill={PALETTE.neutral.cloudWhite}
            />
          </g>
        </g>
      );
    }

    // bodyPose === "idle"
    return (
      <g id="tangan">
        <ellipse
          cx={92}
          cy={236}
          rx={17}
          ry={27}
          transform="rotate(18 92 236)"
          fill={PALETTE.character.skinWarmMedium}
          {...outlineStd}
        />
        <ellipse
          cx={228}
          cy={236}
          rx={17}
          ry={27}
          transform="rotate(-18 228 236)"
          fill={PALETTE.character.skinWarmMedium}
          {...outlineStd}
        />
      </g>
    );
  };

  return (
    <svg
      viewBox="10 28 300 308"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Karakter Sidekick Bobo"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={160}
        cy={318}
        rx={shadowRx}
        ry={11}
        fill={PALETTE.neutral.warmSand}
        opacity={shadowOpacity}
      />

      {/* Seluruh badan & kepala Bobo digeser halus mengikuti pose */}
      <g transform={poseTransform}>
        {/* Lapisan Kaki */}
        {renderLegs()}

        {/* Lapisan Badan (tubuh empuk, perut lembut, syal kecil biru pastel) */}
        <g id="badan">
          <path
            d="M 102 222 C 96 184, 126 174, 160 174 C 194 174, 224 184, 218 222 C 228 268, 206 302, 160 302 C 114 302, 92 268, 102 222 Z"
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          {/* Perut oval krem lembut */}
          <ellipse
            cx={160}
            cy={248}
            rx={40}
            ry={40}
            fill={PALETTE.neutral.cloudWhite}
          />
          {/* Syal kecil lembut di leher */}
          <path
            d="M 176 202 L 194 202 L 198 226 Q 198 234 187 234 Q 176 234 176 226 Z"
            fill={PALETTE.accents.powderBlue}
            {...outlineSubtle}
          />
          <rect
            x={114}
            y={184}
            width={92}
            height={22}
            rx={11}
            fill={PALETTE.accents.powderBlue}
            {...outlineSubtle}
          />
        </g>

        {/* Tangan dirender di belakang kepala saat idle/jump/clap, dan di depan dagu saat peek */}
        {bodyPose !== "peek" && renderHands()}

        {/* Lapisan Telinga */}
        <g id="telinga">
          <circle
            cx={96}
            cy={74}
            r={27}
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          <circle cx={96} cy={76} r={14} fill={PALETTE.accents.blushPink} />

          <circle
            cx={224}
            cy={74}
            r={27}
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          <circle cx={224} cy={76} r={14} fill={PALETTE.accents.blushPink} />
        </g>

        {/* Lapisan Kepala */}
        <g id="kepala">
          <path
            d="M 78 134 C 78 86, 114 64, 160 64 C 206 64, 242 86, 242 134 C 242 174, 212 194, 160 194 C 108 194, 78 174, 78 134 Z"
            fill={PALETTE.character.skinWarmMedium}
            {...outlineStd}
          />
          {/* Pipi merona lembut */}
          <ellipse
            cx={104}
            cy={146}
            rx={14}
            ry={9}
            fill={PALETTE.character.cheekBlush}
            opacity={expression === "laughing" ? 0.85 : 0.65}
          />
          <ellipse
            cx={216}
            cy={146}
            rx={14}
            ry={9}
            fill={PALETTE.character.cheekBlush}
            opacity={expression === "laughing" ? 0.85 : 0.65}
          />
        </g>

        {/* Lapisan Mata */}
        <g id="mata">
          {renderEyebrows()}
          {renderEyes()}
        </g>

        {/* Lapisan Mulut & Moncong */}
        <g id="mulut-moncong">
          <ellipse
            cx={160}
            cy={152}
            rx={33}
            ry={24}
            fill={PALETTE.neutral.cloudWhite}
          />
          {/* Hidung beruang bulat lembut */}
          <ellipse
            cx={160}
            cy={142}
            rx={10.5}
            ry={7.5}
            fill={PALETTE.character.hairCocoa}
          />
          <ellipse
            cx={156.5}
            cy={139.5}
            rx={3}
            ry={1.8}
            fill={PALETTE.neutral.cloudWhite}
            opacity={0.75}
          />
          {renderMouth()}
        </g>

        {/* Saat pose peek, cakar berada di depan pipi bawah/dagu */}
        {bodyPose === "peek" && renderHands()}
      </g>
    </svg>
  );
};
