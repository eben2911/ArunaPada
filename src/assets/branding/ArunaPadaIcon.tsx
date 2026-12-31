import React, { useId } from "react";
import { BRAND_PALETTE, BRAND_STROKE } from "../../design/brandTheme";

export type ArunaPadaIconAnimation = {
  /** Geser vertikal bukit sage dalam satuan viewBox (0 = posisi akhir) */
  hillOffsetY?: number;
  /** Geser vertikal matahari terbit dalam satuan viewBox (0 = posisi akhir) */
  sunOffsetY?: number;
  /** Opacity matahari (0..1) */
  sunOpacity?: number;
  /** Progres muncul tiap 7 titik sinar matahari (0..1 per titik, urutan kiri -> kanan) */
  rayProgress?: readonly number[];
  /** Skala napas lembut khusus kelompok 7 titik sinar (mis. 1.0 -> 1.02 -> 1.0) */
  raysBreathScale?: number;
  /** Progres muncul jejak kaki mungil di bukit (0..1) */
  footprintProgress?: number;
  /** Opacity lingkaran latar & bingkai luar (0..1, khusus showCircleBg=true) */
  circleBgOpacity?: number;
};

export type ArunaPadaIconProps = {
  /** Tampilkan latar lingkaran krem pagi (#FFF8EE) atau versi transparan */
  showCircleBg?: boolean;
  /** Ukuran lebar & tinggi SVG dalam piksel (persegi 1:1) */
  size?: number;
  /** Kontrol animasi per lapisan untuk bumper (opsional; default statis penuh) */
  animation?: ArunaPadaIconAnimation;
  style?: React.CSSProperties;
  className?: string;
};

type DotRay = {
  angleDeg: number;
  radius: number;
  fill: string;
};

const SUN_CENTER_X = 120;
const SUN_CENTER_Y = 132;
const SUN_RADIUS = 56;
const RAY_ORBIT = 81;

/**
 * 7 sinar matahari berbentuk titik bulat lembut (bukan garis/segitiga tajam)
 * melengkung simetris di atas matahari terbit.
 */
const DOT_RAYS: readonly DotRay[] = [
  { angleDeg: -75, radius: 5.6, fill: BRAND_PALETTE.peachDawn },
  { angleDeg: -50, radius: 6.8, fill: BRAND_PALETTE.butterSun },
  { angleDeg: -25, radius: 6.2, fill: BRAND_PALETTE.peachDawn },
  { angleDeg: 0, radius: 7.4, fill: BRAND_PALETTE.butterSun },
  { angleDeg: 25, radius: 6.2, fill: BRAND_PALETTE.peachDawn },
  { angleDeg: 50, radius: 6.8, fill: BRAND_PALETTE.butterSun },
  { angleDeg: 75, radius: 5.6, fill: BRAND_PALETTE.peachDawn },
];

/**
 * ArunaPadaIcon — Ikon utama channel "Aruna Pada" ("Langkah Fajar"):
 * - Setengah lingkaran matahari terbit bergradasi butterSun -> peachDawn
 * - 7 sinar berbentuk titik bulat lembut
 * - Bukit lengkung pastel softSage
 * - 1 simbol jejak langkah mungil yang menggemaskan di area bukit bawah
 */
export const ArunaPadaIcon: React.FC<ArunaPadaIconProps> = ({
  showCircleBg = true,
  size = 240,
  animation,
  style,
  className,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const sunGradId = `aruna-sun-${uid}`;
  const circleClipId = `aruna-clip-${uid}`;
  const dawnGlowId = `aruna-glow-${uid}`;

  const hillOffsetY = animation?.hillOffsetY ?? 0;
  const sunOffsetY = animation?.sunOffsetY ?? 0;
  const sunOpacity = animation?.sunOpacity ?? 1;
  const rayProgress = animation?.rayProgress;
  const raysBreathScale = animation?.raysBreathScale ?? 1;
  const footprintProgress = animation?.footprintProgress ?? 1;
  const circleBgOpacity = animation?.circleBgOpacity ?? 1;

  const outlineMain = {
    stroke: BRAND_STROKE.color,
    strokeWidth: BRAND_STROKE.width.standard,
    strokeLinecap: BRAND_STROKE.lineCap,
    strokeLinejoin: BRAND_STROKE.lineJoin,
  } as const;

  const footprintStroke = {
    stroke: BRAND_STROKE.color,
    strokeWidth: 2.4,
    strokeLinecap: BRAND_STROKE.lineCap,
    strokeLinejoin: BRAND_STROKE.lineJoin,
  } as const;

  const renderFootprint = (centerY: number) => {
    const fpScale = 0.94 * (0.65 + 0.35 * footprintProgress);
    const fpOpacity = Math.max(0, Math.min(1, footprintProgress));
    return (
      <g
        id="aruna-tiny-footprint"
        transform={`translate(${SUN_CENTER_X}, ${centerY + hillOffsetY}) rotate(-10) scale(${fpScale})`}
        fill={BRAND_PALETTE.morningCream}
        opacity={fpOpacity}
        {...footprintStroke}
      >
      {/* Telapak kaki mungil membulat lembut (bagian depan agak lebar, tumit bulat) */}
      <path d="M -11 -4 C -13 -13, 3 -15, 11 -8 C 16 -2, 13 8, 9 14 C 7 21, 4 26, -3 26 C -10 26, -12 20, -11 12 C -11 5, -10 1, -11 -4 Z" />
      {/* 5 jari kaki bulat mungil yang berjarak rapi & tetap jelas di ukuran 150px */}
      <ellipse
        cx={-11.2}
        cy={-21}
        rx={5.0}
        ry={5.8}
        transform="rotate(-12 -11.2 -21)"
      />
      <ellipse
        cx={-1.4}
        cy={-24.2}
        rx={3.6}
        ry={4.3}
        transform="rotate(-4 -1.4 -24.2)"
      />
      <ellipse
        cx={6.6}
        cy={-22}
        rx={3.3}
        ry={3.9}
        transform="rotate(6 6.6 -22)"
      />
      <ellipse
        cx={13.4}
        cy={-17.2}
        rx={3.0}
        ry={3.5}
        transform="rotate(15 13.4 -17.2)"
      />
      <ellipse
        cx={18.6}
        cy={-11.0}
        rx={2.7}
        ry={3.1}
        transform="rotate(24 18.6 -11.0)"
      />
    </g>
    );
  };

  const renderSunAndRays = () => (
    <>
      {/* 7 sinar titik bulat lembut (bisa bernapas halus & muncul berurutan) */}
      <g
        id="aruna-sun-rays"
        transform={`translate(${SUN_CENTER_X}, ${SUN_CENTER_Y}) scale(${raysBreathScale}) translate(${-SUN_CENTER_X}, ${-SUN_CENTER_Y})`}
      >
        {DOT_RAYS.map((ray, idx) => {
          const rad = (ray.angleDeg * Math.PI) / 180;
          const cx = SUN_CENTER_X + RAY_ORBIT * Math.sin(rad);
          const cy = SUN_CENTER_Y - RAY_ORBIT * Math.cos(rad);
          const p = rayProgress ? Math.max(0, Math.min(1, rayProgress[idx] ?? 1)) : 1;
          const dotScale = 0.35 + 0.65 * p;
          return (
            <g
              key={idx}
              transform={`translate(${cx}, ${cy}) scale(${dotScale})`}
              opacity={p}
            >
              <circle
                cx={0}
                cy={0}
                r={ray.radius}
                fill={ray.fill}
                stroke={BRAND_STROKE.color}
                strokeWidth={3.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          );
        })}
      </g>

      {/* Matahari terbit setengah lingkaran bergradasi butterSun -> peachDawn */}
      <g
        id="aruna-rising-sun"
        transform={`translate(0, ${sunOffsetY})`}
        opacity={sunOpacity}
      >
        <circle
          cx={SUN_CENTER_X}
          cy={SUN_CENTER_Y}
          r={SUN_RADIUS}
          fill={`url(#${sunGradId})`}
          {...outlineMain}
        />
        {/* Kilau pastel lembut di lengkung kiri atas matahari */}
        <path
          d="M 86 108 A 42 42 0 0 1 112 91"
          fill="none"
          stroke={BRAND_PALETTE.morningCream}
          strokeWidth={5.5}
          strokeLinecap="round"
          opacity={0.62}
        />
      </g>
    </>
  );

  return (
    <svg
      viewBox="0 0 240 240"
      width={size}
      height={size}
      style={style}
      className={className}
      role="img"
      aria-label="Ikon Aruna Pada"
    >
      <defs>
        <linearGradient id={sunGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="10%" stopColor={BRAND_PALETTE.butterSun} />
          <stop offset="92%" stopColor={BRAND_PALETTE.peachDawn} />
        </linearGradient>

        <radialGradient id={dawnGlowId} cx="50%" cy="56%" r="54%">
          <stop
            offset="0%"
            stopColor={BRAND_PALETTE.butterSun}
            stopOpacity={0.34}
          />
          <stop
            offset="65%"
            stopColor={BRAND_PALETTE.peachDawn}
            stopOpacity={0.1}
          />
          <stop
            offset="100%"
            stopColor={BRAND_PALETTE.morningCream}
            stopOpacity={0}
          />
        </radialGradient>

        {showCircleBg && (
          <clipPath id={circleClipId}>
            <circle cx={120} cy={120} r={107} />
          </clipPath>
        )}
      </defs>

      {showCircleBg ? (
        <>
          {/* Latar lingkaran krem pagi (#FFF8EE) dengan pendaran fajar lembut */}
          <circle
            cx={120}
            cy={120}
            r={108}
            fill={BRAND_PALETTE.morningCream}
            opacity={circleBgOpacity}
          />

          <g clipPath={`url(#${circleClipId})`}>
            <circle
              cx={120}
              cy={124}
              r={108}
              fill={`url(#${dawnGlowId})`}
              opacity={sunOpacity}
            />

            {renderSunAndRays()}

            {/* Bukit lengkung pastel softSage di area bawah */}
            <g id="aruna-sage-hill" transform={`translate(0, ${hillOffsetY})`}>
              {/* Bayangan bukit sangat halus di bawah lengkung utama */}
              <path
                d="M 8 144 Q 120 108 232 144 L 232 238 L 8 238 Z"
                fill={BRAND_PALETTE.softSage}
              />
              {/* Lengkung highlight lembut di tepi atas bukit */}
              <path
                d="M 24 146 Q 120 116 216 146"
                fill="none"
                stroke={BRAND_PALETTE.support.sageHillBack}
                strokeWidth={7}
                strokeLinecap="round"
                opacity={0.75}
              />
              {/* Garis kontur bukit yang membulat ramah */}
              <path
                d="M 8 144 Q 120 108 232 144"
                fill="none"
                {...outlineMain}
              />
            </g>

            {renderFootprint(179)}
          </g>

          {/* Bingkai lingkaran lembut cokelat kakao di lapis paling atas */}
          <circle
            cx={120}
            cy={120}
            r={108}
            fill="none"
            stroke={BRAND_STROKE.color}
            strokeWidth={BRAND_STROKE.width.outer}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={circleBgOpacity}
          />
        </>
      ) : (
        /* Versi latar transparan: matahari terbit + 7 titik sinar + gundukan bukit membulat penuh (optik tengah) */
        <g transform="translate(0, -13)">
          {renderSunAndRays()}

          <g
            id="aruna-sage-hill-transparent"
            transform={`translate(0, ${hillOffsetY})`}
          >
            <path
              d="M 28 144 C 82 118, 158 118, 212 144 C 228 152, 224 192, 184 211 C 146 228, 94 228, 56 211 C 16 192, 12 152, 28 144 Z"
              fill={BRAND_PALETTE.softSage}
              {...outlineMain}
            />
            <path
              d="M 44 148 C 90 128, 150 128, 196 148"
              fill="none"
              stroke={BRAND_PALETTE.support.sageHillBack}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.7}
            />
          </g>

          {renderFootprint(177)}
        </g>
      )}
    </svg>
  );
};
