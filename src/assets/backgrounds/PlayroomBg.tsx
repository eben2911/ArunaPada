import React from "react";
import { PALETTE, STROKE, VIDEO_CONFIG } from "../../design/palette";

export type PlayroomBgProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * PlayroomBg — Latar ruang bermain balita 1920x1080 bernuansa pastel hangat.
 * Bagian tengah layar dibuat lapang dan tenang (low-stimulation) agar karakter
 * dan objek utama selalu menjadi fokus utama.
 */
export const PlayroomBg: React.FC<PlayroomBgProps> = ({
  width = VIDEO_CONFIG.width,
  height = VIDEO_CONFIG.height,
  style,
  className,
}) => {
  const bgStroke = {
    stroke: STROKE.softColor,
    strokeWidth: STROKE.width.background,
    strokeLinecap: STROKE.lineCap,
    strokeLinejoin: STROKE.lineJoin,
  } as const;

  return (
    <svg
      viewBox={`0 0 ${VIDEO_CONFIG.width} ${VIDEO_CONFIG.height}`}
      width={width}
      height={height}
      style={style}
      className={className}
      role="img"
      aria-label="Latar belakang ruang bermain balita"
    >
      {/* Dinding atas krem hangat */}
      <g id="bg-wall">
        <rect
          x={0}
          y={0}
          width={VIDEO_CONFIG.width}
          height={740}
          fill={PALETTE.neutral.canvasCream}
        />
        {/* Panel dinding bawah (wainscoting lembut) */}
        <rect
          x={0}
          y={540}
          width={VIDEO_CONFIG.width}
          height={200}
          fill={PALETTE.neutral.softPaper}
        />
        {/* Garis lis dinding halus */}
        <rect
          x={0}
          y={534}
          width={VIDEO_CONFIG.width}
          height={12}
          fill={PALETTE.neutral.warmSand}
        />
        {/* Garis papan dinding vertikal sangat halus */}
        {[160, 320, 480, 1440, 1600, 1760].map((x) => (
          <line
            key={x}
            x1={x}
            y1={546}
            x2={x}
            y2={740}
            stroke={PALETTE.neutral.warmSand}
            strokeWidth={2}
            opacity={0.75}
          />
        ))}
      </g>

      {/* Lantai kayu pastel lembut & baseboard */}
      <g id="bg-floor">
        <rect
          x={0}
          y={740}
          width={VIDEO_CONFIG.width}
          height={340}
          fill={PALETTE.environment.warmSoil}
          opacity={0.58}
        />
        {/* Lapisan krem di bawah lantai agar tetap cerah & hangat */}
        <rect
          x={0}
          y={740}
          width={VIDEO_CONFIG.width}
          height={340}
          fill={PALETTE.neutral.warmSand}
          opacity={0.55}
        />
        {/* Garis papan lantai horizontal halus */}
        <line
          x1={0}
          y1={816}
          x2={VIDEO_CONFIG.width}
          y2={816}
          stroke={PALETTE.environment.warmSoil}
          strokeWidth={2}
          opacity={0.55}
        />
        <line
          x1={0}
          y1={912}
          x2={VIDEO_CONFIG.width}
          y2={912}
          stroke={PALETTE.environment.warmSoil}
          strokeWidth={2}
          opacity={0.55}
        />
        <line
          x1={0}
          y1={1012}
          x2={VIDEO_CONFIG.width}
          y2={1012}
          stroke={PALETTE.environment.warmSoil}
          strokeWidth={2}
          opacity={0.55}
        />
        {/* Lis bawah dinding (baseboard) */}
        <rect
          x={0}
          y={728}
          width={VIDEO_CONFIG.width}
          height={18}
          fill={PALETTE.neutral.cloudWhite}
          {...bgStroke}
        />
      </g>

      {/* Karpet bermain oval lembut di tengah bawah (panggung karakter) */}
      <g id="bg-rug">
        <ellipse
          cx={960}
          cy={915}
          rx={620}
          ry={122}
          fill={PALETTE.environment.meadowGreen}
          {...bgStroke}
        />
        <ellipse
          cx={960}
          cy={915}
          rx={566}
          ry={98}
          fill={PALETTE.neutral.softPaper}
          stroke={PALETTE.neutral.cloudWhite}
          strokeWidth={5}
          strokeDasharray="18 14"
        />
      </g>

      {/* Jendela simpel di sisi kiri (menjaga bagian tengah tetap lapang) */}
      <g id="bg-window" transform="translate(110, 128)">
        {/* Bingkai luar jendela */}
        <rect
          x={0}
          y={0}
          width={296}
          height={326}
          rx={24}
          fill={PALETTE.neutral.cloudWhite}
          {...bgStroke}
        />
        {/* Kaca jendela (pemandangan langit pagi lembut) */}
        <rect
          x={18}
          y={18}
          width={260}
          height={290}
          rx={14}
          fill={PALETTE.environment.skyHorizon}
          {...bgStroke}
        />
        {/* Awan lembut di luar jendela */}
        <g fill={PALETTE.neutral.cloudWhite} opacity={0.92}>
          <circle cx={92} cy={104} r={24} />
          <circle cx={120} cy={94} r={28} />
          <circle cx={148} cy={104} r={22} />
          <rect x={90} y={104} width={60} height={24} rx={12} />
        </g>
        {/* Matahari lembut kecil */}
        <circle
          cx={224}
          cy={76}
          r={24}
          fill={PALETTE.environment.sunlightButter}
        />
        {/* Bukit hijau jauh di luar jendela */}
        <path
          d="M 18 264 Q 96 226 172 258 Q 228 232 278 260 L 278 294 Q 278 308 264 308 L 32 308 Q 18 308 18 294 Z"
          fill={PALETTE.environment.meadowGreen}
        />
        {/* Palang jendela sederhana */}
        <rect
          x={142}
          y={18}
          width={12}
          height={290}
          fill={PALETTE.neutral.cloudWhite}
          {...bgStroke}
        />
        <rect
          x={18}
          y={156}
          width={260}
          height={12}
          fill={PALETTE.neutral.cloudWhite}
          {...bgStroke}
        />
        {/* Gorden samping lembut kiri & kanan */}
        <path
          d="M -14 -8 L 62 -8 Q 52 130 16 250 L -14 250 Z"
          fill={PALETTE.accents.powderBlue}
          opacity={0.75}
          {...bgStroke}
        />
        <path
          d="M 310 -8 L 234 -8 Q 244 130 280 250 L 310 250 Z"
          fill={PALETTE.accents.powderBlue}
          opacity={0.75}
          {...bgStroke}
        />
        {/* Rel gorden membulat */}
        <rect
          x={-26}
          y={-18}
          width={348}
          height={14}
          rx={7}
          fill={PALETTE.environment.warmSoil}
          {...bgStroke}
        />
        {/* Ambang bawah jendela */}
        <rect
          x={-16}
          y={318}
          width={328}
          height={22}
          rx={11}
          fill={PALETTE.neutral.cloudWhite}
          {...bgStroke}
        />
      </g>

      {/* Dekorasi minimal di sisi kanan (rak kecil & bingkai awan lembut) */}
      <g id="bg-decor-right">
        {/* Bingkai gambar sederhana berbentuk bulat persegi */}
        <g transform="translate(1548, 146)">
          <rect
            x={0}
            y={0}
            width={176}
            height={142}
            rx={22}
            fill={PALETTE.neutral.cloudWhite}
            {...bgStroke}
          />
          <rect
            x={16}
            y={16}
            width={144}
            height={110}
            rx={14}
            fill={PALETTE.environment.skyHorizon}
          />
          {/* Ilustrasi awan mini tenang */}
          <g fill={PALETTE.neutral.cloudWhite}>
            <circle cx={68} cy={76} r={18} />
            <circle cx={90} cy={68} r={22} />
            <circle cx={112} cy={78} r={16} />
            <rect x={66} y={76} width={48} height={18} rx={9} />
          </g>
        </g>

        {/* Rak dinding kayu simpel di bawah bingkai */}
        <g transform="translate(1514, 392)">
          {/* 2 buku pastel berdiri rapi */}
          <rect
            x={26}
            y={-76}
            width={26}
            height={76}
            rx={8}
            fill={PALETTE.accents.lavenderMist}
            {...bgStroke}
          />
          <rect
            x={56}
            y={-64}
            width={24}
            height={64}
            rx={8}
            fill={PALETTE.accents.butterYellow}
            {...bgStroke}
          />
          {/* Pot tanaman bulat simpel */}
          <g transform="translate(158, 0)">
            <ellipse
              cx={18}
              cy={-54}
              rx={16}
              ry={22}
              transform="rotate(-22 18 -54)"
              fill={PALETTE.environment.leafSage}
              {...bgStroke}
            />
            <ellipse
              cx={38}
              cy={-56}
              rx={16}
              ry={22}
              transform="rotate(20 38 -56)"
              fill={PALETTE.accents.mintGreen}
              {...bgStroke}
            />
            <path
              d="M 8 -40 L 48 -40 L 42 0 L 14 0 Z"
              fill={PALETTE.accents.peachApricot}
              {...bgStroke}
            />
            <rect
              x={4}
              y={-46}
              width={48}
              height={12}
              rx={6}
              fill={PALETTE.accents.peachApricot}
              {...bgStroke}
            />
          </g>
          {/* Papan rak */}
          <rect
            x={0}
            y={0}
            width={248}
            height={18}
            rx={9}
            fill={PALETTE.environment.warmSoil}
            {...bgStroke}
          />
        </g>
      </g>
    </svg>
  );
};
