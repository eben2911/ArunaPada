import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_PALETTE } from "../design/brandTheme";
import { PALETTE, STROKE, VIDEO_CONFIG } from "../design/palette";

export type Season3BackdropTheme = "road" | "town" | "nature";

export type Season3BackdropProps = {
  /** Tema latar pastel low-stimulation: 'road' (Ep 1-2), 'town' (Ep 3-4), 'nature' (Ep 5) */
  theme: Season3BackdropTheme;
};

/**
 * Season3Backdrop — Latar pastel ramah balita 1920x1080 untuk Season 3
 * ("Jalan-Jalan & Mengenal Dunia") dengan bagian tengah layar tetap lapang
 * dan awan bergerak sangat pelan (low-stimulation).
 */
export const Season3Backdrop: React.FC<Season3BackdropProps> = ({ theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / fps;

  // Awan bergerak sangat pelan agar suasana hidup namun tetap tenang
  const cloudDriftA = Math.sin(tSec * Math.PI * 0.08) * 26;
  const cloudDriftB = Math.cos(tSec * Math.PI * 0.06) * 22;

  const skyTop =
    theme === "nature"
      ? "#CBE2F3"
      : theme === "town"
        ? "#FCEBDD"
        : "#D7E9F6";
  const skyMid =
    theme === "nature"
      ? "#E7F2F9"
      : theme === "town"
        ? "#FFF5E8"
        : "#ECF4FA";

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.neutral.canvasCream }}>
      <svg
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        viewBox={`0 0 ${VIDEO_CONFIG.width} ${VIDEO_CONFIG.height}`}
        style={{ position: "absolute", inset: 0 }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`s3-sky-${theme}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="56%" stopColor={skyMid} />
            <stop offset="100%" stopColor={BRAND_PALETTE.morningCream} />
          </linearGradient>
          <radialGradient id={`s3-sun-${theme}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={BRAND_PALETTE.butterSun} stopOpacity={0.78} />
            <stop offset="60%" stopColor={BRAND_PALETTE.butterSun} stopOpacity={0.22} />
            <stop offset="100%" stopColor={BRAND_PALETTE.butterSun} stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Langit pastel lembut */}
        <rect
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          fill={`url(#s3-sky-${theme})`}
        />

        {/* Matahari pagi lembut di sisi kanan atas (di luar pusat fokus) */}
        <circle cx={1620} cy={190} r={168} fill={`url(#s3-sun-${theme})`} />
        <circle
          cx={1620}
          cy={190}
          r={64}
          fill={BRAND_PALETTE.butterSun}
          stroke={STROKE.softColor}
          strokeWidth={2.5}
          opacity={0.92}
        />

        {/* Dua awan pastel bulat bergerak super pelan */}
        <g transform={`translate(${cloudDriftA}, 0)`} opacity={0.92}>
          <path
            d="M 290 218 C 290 192, 316 174, 344 180 C 356 154, 396 150, 416 172 C 442 168, 468 188, 464 218 Z"
            fill={PALETTE.neutral.cloudWhite}
            stroke={STROKE.softColor}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>
        <g transform={`translate(${cloudDriftB}, 0)`} opacity={0.88}>
          <path
            d="M 1210 184 C 1210 162, 1232 148, 1256 154 C 1268 132, 1304 130, 1322 150 C 1344 146, 1366 164, 1362 184 Z"
            fill={PALETTE.neutral.cloudWhite}
            stroke={STROKE.softColor}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>

        {/* =============================================================== */}
        {/* TEMA 1: ROAD — Jalan kota tenang & trotoar pastel (Ep 1 & Ep 2) */}
        {/* =============================================================== */}
        {theme === "road" && (
          <g>
            {/* Bukit hijau halus & deretan siluet kota jauh di sisi kiri/kanan */}
            <path
              d="M 0 680 Q 480 618 960 662 T 1920 656 L 1920 760 L 0 760 Z"
              fill={BRAND_PALETTE.support.sageHillBack}
            />
            {/* Rumah pastel mungil jauh di sisi kiri (menjaga tengah tetap lapang) */}
            <g opacity={0.86}>
              <rect
                x={124}
                y={584}
                width={106}
                height={90}
                rx={14}
                fill="#F7DEC8"
                stroke={STROKE.softColor}
                strokeWidth={2.5}
              />
              <path
                d="M 114 590 L 177 540 L 240 590 Z"
                fill={BRAND_PALETTE.peachDawn}
                stroke={STROKE.softColor}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <rect x={156} y={616} width={42} height={34} rx={8} fill={PALETTE.neutral.cloudWhite} />
              {/* Pohon bulat kiri */}
              <rect x={286} y={616} width={16} height={54} rx={6} fill="#C6A68D" />
              <circle
                cx={294}
                cy={594}
                r={36}
                fill={PALETTE.environment.meadowGreen}
                stroke={STROKE.softColor}
                strokeWidth={2.5}
              />
            </g>

            {/* Rumah & pohon jauh di sisi kanan */}
            <g opacity={0.86}>
              <rect
                x={1676}
                y={574}
                width={116}
                height={96}
                rx={14}
                fill="#DCEBF4"
                stroke={STROKE.softColor}
                strokeWidth={2.5}
              />
              <path
                d="M 1666 580 L 1734 532 L 1802 580 Z"
                fill={PALETTE.accents.butterYellow}
                stroke={STROKE.softColor}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <rect x={1712} y={608} width={44} height={34} rx={8} fill={PALETTE.neutral.cloudWhite} />
              <rect x={1592} y={612} width={16} height={56} rx={6} fill="#C6A68D" />
              <circle
                cx={1600}
                cy={588}
                r={38}
                fill={BRAND_PALETTE.softSage}
                stroke={STROKE.softColor}
                strokeWidth={2.5}
              />
            </g>

            {/* Rumput tepi atas jalan */}
            <rect x={0} y={672} width={1920} height={68} fill={PALETTE.environment.meadowGreen} />
            <line x1={0} y1={672} x2={1920} y2={672} stroke={STROKE.softColor} strokeWidth={2.5} opacity={0.65} />

            {/* Jalan raya pastel tenang (abu hangat lembut, tidak gelap) */}
            <rect x={0} y={740} width={1920} height={198} fill="#CFCAC2" />
            <line x1={0} y1={740} x2={1920} y2={740} stroke={STROKE.softColor} strokeWidth={3} opacity={0.65} />
            {/* Garis marka jalan krem lembut */}
            <line
              x1={40}
              y1={838}
              x2={1880}
              y2={838}
              stroke={BRAND_PALETTE.morningCream}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray="68 54"
              opacity={0.85}
            />

            {/* Trotoar pastel hangat di bagian bawah untuk Mila & Bobo berdiri aman */}
            <rect x={0} y={938} width={1920} height={142} fill={PALETTE.neutral.softPaper} />
            <rect x={0} y={938} width={1920} height={18} fill={PALETTE.neutral.warmSand} />
            <line x1={0} y1={938} x2={1920} y2={938} stroke={STROKE.softColor} strokeWidth={3} opacity={0.75} />
          </g>
        )}

        {/* =============================================================== */}
        {/* TEMA 2: TOWN — Lingkungan kota ramah & hangat (Ep 3 & Ep 4)     */}
        {/* =============================================================== */}
        {theme === "town" && (
          <g>
            {/* Bukit belakang pastel lembut */}
            <path
              d="M 0 688 C 440 612, 1480 612, 1920 688 L 1920 820 L 0 820 Z"
              fill={BRAND_PALETTE.support.sageHillBack}
            />

            {/* Siluet gedung kota ramah jauh di kiri & kanan */}
            <g opacity={0.8}>
              <rect x={96} y={548} width={118} height={144} rx={16} fill="#F4DFD0" stroke={STROKE.softColor} strokeWidth={2.5} />
              <rect x={122} y={576} width={26} height={26} rx={6} fill={PALETTE.neutral.cloudWhite} />
              <rect x={162} y={576} width={26} height={26} rx={6} fill={PALETTE.neutral.cloudWhite} />
              <rect x={122} y={618} width={26} height={26} rx={6} fill={PALETTE.neutral.cloudWhite} />
              <rect x={162} y={618} width={26} height={26} rx={6} fill={PALETTE.neutral.cloudWhite} />

              <rect x={236} y={592} width={86} height={98} rx={14} fill="#E4EEF5" stroke={STROKE.softColor} strokeWidth={2.5} />
              <rect x={258} y={618} width={42} height={28} rx={6} fill={PALETTE.neutral.cloudWhite} />

              <rect x={1690} y={556} width={124} height={138} rx={16} fill="#F6E6C9" stroke={STROKE.softColor} strokeWidth={2.5} />
              <rect x={1718} y={584} width={28} height={26} rx={6} fill={PALETTE.neutral.cloudWhite} />
              <rect x={1760} y={584} width={28} height={26} rx={6} fill={PALETTE.neutral.cloudWhite} />
              <rect x={1718} y={626} width={28} height={26} rx={6} fill={PALETTE.neutral.cloudWhite} />
              <rect x={1760} y={626} width={28} height={26} rx={6} fill={PALETTE.neutral.cloudWhite} />

              {/* Pepohonan ramah di sisi tepi */}
              <rect x={1612} y={626} width={16} height={58} rx={6} fill="#C6A68D" />
              <circle cx={1620} cy={600} r={38} fill={PALETTE.environment.meadowGreen} stroke={STROKE.softColor} strokeWidth={2.5} />
            </g>

            {/* Hamparan rumput taman kota & jalur jalan setapak krem */}
            <path
              d="M 0 704 Q 960 664 1920 704 L 1920 1080 L 0 1080 Z"
              fill={PALETTE.environment.meadowGreen}
            />
            <path
              d="M 0 704 Q 960 664 1920 704"
              fill="none"
              stroke={STROKE.softColor}
              strokeWidth={2.5}
              opacity={0.5}
            />
            {/* Jalur plaza krem hangat tempat Mila, Bobo & objek berdiri */}
            <ellipse
              cx={960}
              cy={968}
              rx={1060}
              ry={168}
              fill={PALETTE.neutral.softPaper}
              stroke={PALETTE.neutral.warmSand}
              strokeWidth={6}
            />
          </g>
        )}

        {/* =============================================================== */}
        {/* TEMA 3: NATURE — Langit pastel lembut & horizon alam (Ep 5)     */}
        {/* =============================================================== */}
        {theme === "nature" && (
          <g>
            {/* Lapisan pegunungan/bukit horizon sangat halus di kejauhan */}
            <path
              d="M 0 694 C 360 598, 720 622, 1020 668 C 1340 714, 1620 606, 1920 676 L 1920 820 L 0 820 Z"
              fill="#D2E4D2"
              opacity={0.85}
            />
            <path
              d="M 0 742 C 480 674, 1440 674, 1920 742 L 1920 1080 L 0 1080 Z"
              fill={BRAND_PALETTE.softSage}
            />
            <path
              d="M 0 742 C 480 674, 1440 674, 1920 742"
              fill="none"
              stroke={BRAND_PALETTE.support.sageHillDeep}
              strokeWidth={3}
              opacity={0.55}
            />
            {/* Pijakan padang rumput lembut di bawah */}
            <path
              d="M 0 886 C 520 834, 1400 834, 1920 886 L 1920 1080 L 0 1080 Z"
              fill={PALETTE.environment.meadowGreen}
            />
            {/* Pendaran krem panggung di tengah agar ilustrasi alam menonjol lembut */}
            <ellipse
              cx={960}
              cy={512}
              rx={520}
              ry={310}
              fill={BRAND_PALETTE.morningCream}
              opacity={0.34}
            />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
