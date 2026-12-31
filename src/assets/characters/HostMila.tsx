import React from "react";
import { PALETTE, STROKE, getOutlineProps } from "../../design/palette";

export type MilaExpression = "happy" | "curious" | "proud" | "surprised";
export type MilaMouthState = "closed" | "openSmall" | "openWide";
export type MilaHandPose = "idle" | "wave" | "point";

export type HostMilaProps = {
  expression?: MilaExpression;
  mouthState?: MilaMouthState;
  isBlinking?: boolean;
  handPose?: MilaHandPose;
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * HostMila — Karakter utama anak perempuan ramah usia pra-sekolah / kakak ceria.
 * Proporsi lembut ramah balita (kepala agak besar, sudut membulat, tanpa detail tajam).
 * 100% mengikuti palet warna dan standar garis di src/design/palette.ts.
 */
export const HostMila: React.FC<HostMilaProps> = ({
  expression = "happy",
  mouthState = "closed",
  isBlinking = false,
  handPose = "idle",
  width = 360,
  height = 424,
  style,
  className,
}) => {
  const outlineStd = getOutlineProps("standard");
  const outlineSubtle = getOutlineProps("subtle");

  const renderEyebrows = () => {
    switch (expression) {
      case "curious":
        return (
          <>
            {/* Alis kiri sedikit naik penuh rasa ingin tahu */}
            <path
              d="M 134 136 Q 149 126 162 134"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            {/* Alis kanan santai melengkung */}
            <path
              d="M 198 140 Q 211 135 224 140"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
          </>
        );
      case "proud":
        return (
          <>
            <path
              d="M 135 137 Q 149 129 162 136"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            <path
              d="M 198 136 Q 211 129 225 137"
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
              d="M 135 132 Q 149 123 162 131"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            <path
              d="M 198 131 Q 211 123 225 132"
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
              d="M 136 140 Q 149 134 162 139"
              fill="none"
              {...outlineSubtle}
              stroke={PALETTE.character.hairCocoa}
            />
            <path
              d="M 198 139 Q 211 134 224 140"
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
            d="M 138 164 Q 149 173 160 164"
            fill="none"
            {...outlineStd}
          />
          <path
            d="M 200 164 Q 211 173 222 164"
            fill="none"
            {...outlineStd}
          />
        </>
      );
    }

    if (expression === "proud") {
      return (
        <>
          {/* Mata melengkung tersenyum hangat */}
          <path
            d="M 137 167 Q 149 154 161 167"
            fill="none"
            {...outlineStd}
          />
          <path
            d="M 199 167 Q 211 154 223 167"
            fill="none"
            {...outlineStd}
          />
        </>
      );
    }

    const eyeRx = expression === "surprised" ? 11 : 9.5;
    const eyeRy =
      expression === "surprised" ? 13.5 : expression === "curious" ? 12 : 11;
    const pupilOffsetX = expression === "curious" ? 1.5 : 0;

    return (
      <>
        {/* Mata kiri */}
        <ellipse
          cx={149 + pupilOffsetX}
          cy={163}
          rx={eyeRx}
          ry={eyeRy}
          fill={PALETTE.neutral.outlineInk}
        />
        <circle
          cx={145.5 + pupilOffsetX}
          cy={158.5}
          r={expression === "surprised" ? 4.2 : 3.6}
          fill={PALETTE.neutral.cloudWhite}
        />
        <circle
          cx={152.5 + pupilOffsetX}
          cy={167.5}
          r={1.7}
          fill={PALETTE.neutral.cloudWhite}
        />

        {/* Mata kanan */}
        <ellipse
          cx={211 + pupilOffsetX}
          cy={163}
          rx={eyeRx}
          ry={eyeRy}
          fill={PALETTE.neutral.outlineInk}
        />
        <circle
          cx={207.5 + pupilOffsetX}
          cy={158.5}
          r={expression === "surprised" ? 4.2 : 3.6}
          fill={PALETTE.neutral.cloudWhite}
        />
        <circle
          cx={214.5 + pupilOffsetX}
          cy={167.5}
          r={1.7}
          fill={PALETTE.neutral.cloudWhite}
        />
      </>
    );
  };

  const renderMouth = () => {
    if (mouthState === "closed") {
      switch (expression) {
        case "curious":
          return (
            <path
              d="M 171 193 Q 180 198 189 191"
              fill="none"
              stroke={STROKE.color}
              strokeWidth={4}
              strokeLinecap={STROKE.lineCap}
              strokeLinejoin={STROKE.lineJoin}
            />
          );
        case "proud":
          return (
            <path
              d="M 163 189 Q 180 205 197 189"
              fill="none"
              stroke={STROKE.color}
              strokeWidth={4}
              strokeLinecap={STROKE.lineCap}
              strokeLinejoin={STROKE.lineJoin}
            />
          );
        case "surprised":
          return (
            <path
              d="M 173 195 Q 180 191 187 195"
              fill="none"
              stroke={STROKE.color}
              strokeWidth={4}
              strokeLinecap={STROKE.lineCap}
              strokeLinejoin={STROKE.lineJoin}
            />
          );
        case "happy":
        default:
          return (
            <path
              d="M 166 190 Q 180 202 194 190"
              fill="none"
              stroke={STROKE.color}
              strokeWidth={4}
              strokeLinecap={STROKE.lineCap}
              strokeLinejoin={STROKE.lineJoin}
            />
          );
      }
    }

    if (mouthState === "openSmall") {
      if (expression === "surprised" || expression === "curious") {
        return (
          <ellipse
            cx={180}
            cy={195}
            rx={7.5}
            ry={9}
            fill={PALETTE.accents.coralRose}
            {...outlineSubtle}
          />
        );
      }
      return (
        <g>
          <path
            d="M 168 189 Q 180 192 192 189 Q 191 203 180 203 Q 169 203 168 189 Z"
            fill={PALETTE.accents.coralRose}
            {...outlineSubtle}
          />
          <path
            d="M 173 199 Q 180 195 187 199 Q 184 202 180 202 Q 176 202 173 199 Z"
            fill={PALETTE.accents.blushPink}
          />
        </g>
      );
    }

    // mouthState === "openWide"
    if (expression === "surprised" || expression === "curious") {
      return (
        <g>
          <ellipse
            cx={180}
            cy={197}
            rx={11.5}
            ry={14.5}
            fill={PALETTE.accents.coralRose}
            {...outlineSubtle}
          />
          <ellipse
            cx={180}
            cy={205}
            rx={7}
            ry={4.5}
            fill={PALETTE.accents.blushPink}
          />
        </g>
      );
    }

    return (
      <g>
        <path
          d="M 162 187 Q 180 192 198 187 Q 197 211 180 211 Q 163 211 162 187 Z"
          fill={PALETTE.accents.coralRose}
          {...outlineSubtle}
        />
        <path
          d="M 169 204 Q 180 198 191 204 Q 187 210 180 210 Q 173 210 169 204 Z"
          fill={PALETTE.accents.blushPink}
        />
      </g>
    );
  };

  const renderLeftArm = () => {
    // Tangan di sisi kiri kanvas (outline menyatu mulus antara lengan & telapak)
    const isLiftedSlightly = handPose === "wave" || handPose === "point";
    const armPath = isLiftedSlightly
      ? "M 129 270 Q 108 302 104 334"
      : "M 129 270 Q 114 306 113 340";
    const handCx = isLiftedSlightly ? 103 : 113;
    const handCy = isLiftedSlightly ? 338 : 344;
    const sleeveAngle = isLiftedSlightly ? 20 : 18;

    return (
      <g id="tangan-kiri">
        {/* Layer outline menyatu */}
        <path
          d={armPath}
          fill="none"
          stroke={STROKE.color}
          strokeWidth={26}
          strokeLinecap="round"
        />
        <circle
          cx={handCx}
          cy={handCy}
          r={12}
          fill={STROKE.color}
          {...outlineStd}
        />
        {/* Layer isi warna kulit menyatu tanpa garis potong pergelangan */}
        <path
          d={armPath}
          fill="none"
          stroke={PALETTE.character.skinWarmLight}
          strokeWidth={16}
          strokeLinecap="round"
        />
        <circle
          cx={handCx}
          cy={handCy}
          r={12}
          fill={PALETTE.character.skinWarmLight}
        />
        {/* Lengan baju puff lembut */}
        <ellipse
          cx={131}
          cy={266}
          rx={20}
          ry={18}
          transform={`rotate(${sleeveAngle} 131 266)`}
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />
      </g>
    );
  };

  const renderRightArm = () => {
    // Tangan di sisi kanan kanvas (aktif untuk wave & point)
    if (handPose === "wave") {
      return (
        <g id="tangan-kanan">
          {/* Layer outline menyatu */}
          <path
            d="M 231 264 Q 272 246 292 192"
            fill="none"
            stroke={STROKE.color}
            strokeWidth={26}
            strokeLinecap="round"
          />
          <g transform="translate(296, 180) rotate(18)">
            <ellipse
              cx={-12}
              cy={4}
              rx={7}
              ry={5}
              transform="rotate(-24 -12 4)"
              fill={STROKE.color}
              {...outlineStd}
            />
            <ellipse
              cx={0}
              cy={0}
              rx={13}
              ry={15}
              fill={STROKE.color}
              {...outlineStd}
            />
          </g>
          {/* Layer fill kulit menyatu */}
          <path
            d="M 231 264 Q 272 246 292 192"
            fill="none"
            stroke={PALETTE.character.skinWarmLight}
            strokeWidth={16}
            strokeLinecap="round"
          />
          <g transform="translate(296, 180) rotate(18)">
            <ellipse
              cx={-12}
              cy={4}
              rx={7}
              ry={5}
              transform="rotate(-24 -12 4)"
              fill={PALETTE.character.skinWarmLight}
            />
            <ellipse
              cx={0}
              cy={0}
              rx={13}
              ry={15}
              fill={PALETTE.character.skinWarmLight}
            />
          </g>
          {/* Lengan baju puff */}
          <ellipse
            cx={229}
            cy={264}
            rx={20}
            ry={18}
            transform="rotate(-24 229 264)"
            fill={PALETTE.neutral.cloudWhite}
            {...outlineStd}
          />
        </g>
      );
    }

    if (handPose === "point") {
      return (
        <g id="tangan-kanan">
          {/* Layer outline menyatu */}
          <path
            d="M 231 268 Q 270 266 304 256"
            fill="none"
            stroke={STROKE.color}
            strokeWidth={26}
            strokeLinecap="round"
          />
          <g transform="translate(308, 255) rotate(-10)">
            <rect
              x={4}
              y={-7}
              width={24}
              height={11}
              rx={5.5}
              fill={STROKE.color}
              {...outlineStd}
            />
            <circle cx={0} cy={2} r={12} fill={STROKE.color} {...outlineStd} />
          </g>
          {/* Layer fill kulit menyatu */}
          <path
            d="M 231 268 Q 270 266 304 256"
            fill="none"
            stroke={PALETTE.character.skinWarmLight}
            strokeWidth={16}
            strokeLinecap="round"
          />
          <g transform="translate(308, 255) rotate(-10)">
            <rect
              x={4}
              y={-7}
              width={24}
              height={11}
              rx={5.5}
              fill={PALETTE.character.skinWarmLight}
            />
            <circle cx={0} cy={2} r={12} fill={PALETTE.character.skinWarmLight} />
          </g>
          {/* Lengan baju puff */}
          <ellipse
            cx={229}
            cy={266}
            rx={20}
            ry={18}
            transform="rotate(-14 229 266)"
            fill={PALETTE.neutral.cloudWhite}
            {...outlineStd}
          />
        </g>
      );
    }

    // handPose === "idle"
    return (
      <g id="tangan-kanan">
        <path
          d="M 231 270 Q 246 306 247 340"
          fill="none"
          stroke={STROKE.color}
          strokeWidth={26}
          strokeLinecap="round"
        />
        <circle cx={247} cy={344} r={12} fill={STROKE.color} {...outlineStd} />
        <path
          d="M 231 270 Q 246 306 247 340"
          fill="none"
          stroke={PALETTE.character.skinWarmLight}
          strokeWidth={16}
          strokeLinecap="round"
        />
        <circle
          cx={247}
          cy={344}
          r={12}
          fill={PALETTE.character.skinWarmLight}
        />
        <ellipse
          cx={229}
          cy={266}
          rx={20}
          ry={18}
          transform="rotate(-18 229 266)"
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 48 360 424"
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Karakter Host Mila"
    >
      {/* Bayangan lantai lembut */}
      <ellipse
        cx={180}
        cy={454}
        rx={72}
        ry={12}
        fill={PALETTE.neutral.warmSand}
        opacity={0.65}
      />

      {/* Lapisan Badan (kaki, sepatu, gaun pinafore pastel, kerah, leher) */}
      <g id="badan">
        {/* Kaki kiri & kanan */}
        <rect
          x={147}
          y={368}
          width={22}
          height={64}
          rx={11}
          fill={PALETTE.character.skinWarmLight}
          {...outlineStd}
        />
        <rect
          x={191}
          y={368}
          width={22}
          height={64}
          rx={11}
          fill={PALETTE.character.skinWarmLight}
          {...outlineStd}
        />

        {/* Kaus kaki lembut menyatu seragam dengan outline kaki */}
        <rect
          x={149.5}
          y={408}
          width={17}
          height={22}
          rx={3}
          fill={PALETTE.neutral.cloudWhite}
        />
        <line
          x1={148}
          y1={408}
          x2={168}
          y2={408}
          {...outlineSubtle}
        />
        <rect
          x={193.5}
          y={408}
          width={17}
          height={22}
          rx={3}
          fill={PALETTE.neutral.cloudWhite}
        />
        <line
          x1={192}
          y1={408}
          x2={212}
          y2={408}
          {...outlineSubtle}
        />

        {/* Sepatu bulat ramah anak */}
        <ellipse
          cx={153}
          cy={438}
          rx={21}
          ry={14}
          fill={PALETTE.accents.butterYellow}
          {...outlineStd}
        />
        <ellipse
          cx={207}
          cy={438}
          rx={21}
          ry={14}
          fill={PALETTE.accents.butterYellow}
          {...outlineStd}
        />

        {/* Gaun A-line pastel lembut */}
        <path
          d="M 136 250 Q 180 242 224 250 L 244 374 Q 246 390 228 390 L 132 390 Q 114 390 116 374 Z"
          fill={PALETTE.accents.coralRose}
          {...outlineStd}
        />

        {/* Saku depan setengah lingkaran lembut */}
        <path
          d="M 155 332 L 205 332 L 205 344 Q 205 364 180 364 Q 155 364 155 344 Z"
          fill={PALETTE.accents.peachApricot}
          {...outlineSubtle}
        />

        {/* Dua kancing pastel di dada */}
        <circle
          cx={156}
          cy={288}
          r={6.5}
          fill={PALETTE.accents.butterYellow}
          {...outlineSubtle}
        />
        <circle
          cx={204}
          cy={288}
          r={6.5}
          fill={PALETTE.accents.butterYellow}
          {...outlineSubtle}
        />

        {/* Kerah Peter Pan bulat warna krem awan */}
        <path
          d="M 142 248 Q 144 274 166 270 Q 176 268 180 256 Q 184 268 194 270 Q 216 274 218 248 Z"
          fill={PALETTE.neutral.cloudWhite}
          {...outlineStd}
        />

        {/* Leher lembut */}
        <rect
          x={168}
          y={216}
          width={24}
          height={34}
          rx={12}
          fill={PALETTE.character.skinWarmLight}
          {...outlineStd}
        />
      </g>

      {/* Lapisan Tangan Kiri & Kanan */}
      {renderLeftArm()}
      {renderRightArm()}

      {/* Lapisan Kepala (membungkus telinga, wajah, mata, mulut, rambut agar mudah dianimasikan) */}
      <g id="kepala">
        {/* Massa rambut belakang + dua cepol bundar lembut */}
        <g id="rambut-belakang">
          {/* Cepol kiri */}
          <circle
            cx={102}
            cy={96}
            r={27}
            fill={PALETTE.character.hairCocoa}
            {...outlineStd}
          />
          {/* Cepol kanan */}
          <circle
            cx={258}
            cy={96}
            r={27}
            fill={PALETTE.character.hairCocoa}
            {...outlineStd}
          />
          {/* Ikat rambut pastel bulat */}
          <ellipse
            cx={118}
            cy={110}
            rx={11}
            ry={7}
            transform="rotate(-38 118 110)"
            fill={PALETTE.accents.butterYellow}
            {...outlineSubtle}
          />
          <ellipse
            cx={242}
            cy={110}
            rx={11}
            ry={7}
            transform="rotate(38 242 110)"
            fill={PALETTE.accents.butterYellow}
            {...outlineSubtle}
          />
          {/* Rambut bob membulat di belakang kepala */}
          <path
            d="M 96 164 C 94 102, 130 76, 180 76 C 230 76, 266 102, 264 164 C 263 206, 246 226, 224 226 L 136 226 C 114 226, 97 206, 96 164 Z"
            fill={PALETTE.character.hairCocoa}
            {...outlineStd}
          />
        </g>

        {/* Telinga kiri & kanan */}
        <circle
          cx={106}
          cy={168}
          r={14}
          fill={PALETTE.character.skinWarmLight}
          {...outlineStd}
        />
        <path
          d="M 103 164 Q 108 168 104 173"
          fill="none"
          {...outlineSubtle}
          stroke={PALETTE.character.skinWarmMedium}
        />
        <circle
          cx={254}
          cy={168}
          r={14}
          fill={PALETTE.character.skinWarmLight}
          {...outlineStd}
        />
        <path
          d="M 257 164 Q 252 168 256 173"
          fill="none"
          {...outlineSubtle}
          stroke={PALETTE.character.skinWarmMedium}
        />

        {/* Bentuk wajah bulat ramah anak */}
        <path
          d="M 109 156 C 109 112, 140 92, 180 92 C 220 92, 251 112, 251 156 C 251 200, 224 226, 180 226 C 136 226, 109 200, 109 156 Z"
          fill={PALETTE.character.skinWarmLight}
          {...outlineStd}
        />

        {/* Pipi merona lembut */}
        <ellipse
          cx={134}
          cy={181}
          rx={13}
          ry={8}
          fill={PALETTE.character.cheekBlush}
          opacity={expression === "proud" ? 0.85 : 0.65}
        />
        <ellipse
          cx={226}
          cy={181}
          rx={13}
          ry={8}
          fill={PALETTE.character.cheekBlush}
          opacity={expression === "proud" ? 0.85 : 0.65}
        />

        {/* Hidung kecil lembut */}
        <path
          d="M 176 175 Q 180 179 184 175"
          fill="none"
          stroke={PALETTE.character.skinWarmMedium}
          strokeWidth={3.5}
          strokeLinecap={STROKE.lineCap}
        />

        {/* Lapisan Mata & Alis */}
        <g id="mata">
          {renderEyebrows()}
          {renderEyes()}
        </g>

        {/* Lapisan Mulut */}
        <g id="mulut">{renderMouth()}</g>

        {/* Lapisan Rambut Depan (poni lembut & jepit pastel) */}
        <g id="rambut">
          <path
            d="M 104 156 C 102 104, 134 78, 180 78 C 226 78, 258 104, 256 156 C 248 134, 232 122, 206 116 C 194 128, 162 134, 130 126 C 118 134, 110 144, 104 156 Z"
            fill={PALETTE.character.hairCocoa}
            {...outlineStd}
          />
          {/* Jepit rambut bulat lembut di sisi kanan poni */}
          <rect
            x={211}
            y={109}
            width={24}
            height={11}
            rx={5.5}
            transform="rotate(18 223 114)"
            fill={PALETTE.accents.coralRose}
            {...outlineSubtle}
          />
        </g>
      </g>
    </svg>
  );
};
