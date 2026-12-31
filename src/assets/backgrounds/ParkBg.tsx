import React from "react";
import { PALETTE, STROKE, VIDEO_CONFIG } from "../../design/palette";

export type ParkBgProps = {
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * ParkBg — Latar taman pastel 1920x1080 dengan langit biru lembut, 2 awan bulat,
 * bukit hijau halus, dan area rumput lapang di tengah untuk karakter & objek.
 */
export const ParkBg: React.FC<ParkBgProps> = ({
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
      aria-label="Latar belakang taman pastel"
    >
      <defs>
        <linearGradient id="park-sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PALETTE.environment.skyBlue} />
          <stop offset="100%" stopColor={PALETTE.environment.skyHorizon} />
        </linearGradient>
      </defs>

      {/* Langit biru pastel lembut */}
      <g id="bg-sky">
        <rect
          x={0}
          y={0}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          fill="url(#park-sky-grad)"
        />
        {/* Matahari lembut di kanan atas */}
        <circle
          cx={1676}
          cy={172}
          r={88}
          fill={PALETTE.environment.sunlightButter}
          opacity={0.45}
        />
        <circle
          cx={1676}
          cy={172}
          r={62}
          fill={PALETTE.environment.sunlightButter}
        />
      </g>

      {/* 2 awan bulat empuk */}
      <g id="bg-clouds">
        {/* Awan kiri */}
        <g transform="translate(230, 148)" fill={PALETTE.neutral.cloudWhite}>
          <circle cx={60} cy={66} r={46} />
          <circle cx={126} cy={46} r={60} />
          <circle cx={198} cy={58} r={50} />
          <circle cx={248} cy={72} r={38} />
          <rect x={54} y={66} width={198} height={46} rx={23} />
        </g>

        {/* Awan kanan-tengah */}
        <g
          transform="translate(1150, 198)"
          fill={PALETTE.neutral.cloudWhite}
          opacity={0.94}
        >
          <circle cx={52} cy={58} r={38} />
          <circle cx={106} cy={42} r={50} />
          <circle cx={166} cy={54} r={42} />
          <rect x={48} y={56} width={124} height={40} rx={20} />
        </g>
      </g>

      {/* Bukit hijau halus berlapis */}
      <g id="bg-hills">
        {/* Bukit jauh belakang */}
        <path
          d="M 0 656 Q 390 520 820 622 Q 1340 500 1920 618 L 1920 1080 L 0 1080 Z"
          fill={PALETTE.environment.leafSage}
          opacity={0.62}
        />
        {/* Bukit tengah kiri & kanan */}
        <path
          d="M 0 698 Q 480 614 980 688 Q 1480 606 1920 694 L 1920 1080 L 0 1080 Z"
          fill={PALETTE.environment.meadowGreen}
        />
        {/* Pohon bulat simpel di tepi jauh kiri & kanan (tengah 100% lapang) */}
        <g transform="translate(112, 490)">
          <rect
            x={58}
            y={114}
            width={28}
            height={118}
            rx={12}
            fill={PALETTE.environment.warmSoil}
            {...bgStroke}
          />
          <circle
            cx={44}
            cy={96}
            r={52}
            fill={PALETTE.environment.leafSage}
            {...bgStroke}
          />
          <circle
            cx={102}
            cy={98}
            r={48}
            fill={PALETTE.environment.leafSage}
            {...bgStroke}
          />
          <circle
            cx={72}
            cy={62}
            r={56}
            fill={PALETTE.accents.mintGreen}
            {...bgStroke}
          />
        </g>

        <g transform="translate(1686, 518)">
          <rect
            x={48}
            y={94}
            width={24}
            height={104}
            rx={11}
            fill={PALETTE.environment.warmSoil}
            {...bgStroke}
          />
          <circle
            cx={36}
            cy={82}
            r={44}
            fill={PALETTE.environment.leafSage}
            {...bgStroke}
          />
          <circle
            cx={86}
            cy={84}
            r={42}
            fill={PALETTE.environment.leafSage}
            {...bgStroke}
          />
          <circle
            cx={60}
            cy={52}
            r={48}
            fill={PALETTE.accents.mintGreen}
            {...bgStroke}
          />
        </g>
      </g>

      {/* Area rumput lapang di depan tengah (panggung utama karakter & objek) */}
      <g id="bg-lawn">
        <path
          d="M 0 762 Q 960 706 1920 762 L 1920 1080 L 0 1080 Z"
          fill={PALETTE.environment.meadowGreen}
          stroke={PALETTE.environment.leafSage}
          strokeWidth={3}
        />
        {/* Area lapangan terang lembut di tengah bawah */}
        <ellipse
          cx={960}
          cy={940}
          rx={720}
          ry={126}
          fill={PALETTE.neutral.canvasCream}
          opacity={0.22}
        />
        {/* Beberapa bunga pastel mungil hanya di tepi kiri & kanan */}
        {[
          {
            cx: 196,
            cy: 896,
            petal: PALETTE.neutral.cloudWhite,
            center: PALETTE.accents.butterYellow,
          },
          {
            cx: 268,
            cy: 964,
            petal: PALETTE.accents.butterYellow,
            center: PALETTE.accents.peachApricot,
          },
          {
            cx: 1654,
            cy: 912,
            petal: PALETTE.neutral.cloudWhite,
            center: PALETTE.accents.butterYellow,
          },
          {
            cx: 1732,
            cy: 968,
            petal: PALETTE.accents.blushPink,
            center: PALETTE.accents.butterYellow,
          },
        ].map((flower, idx) => (
          <g key={idx} transform={`translate(${flower.cx}, ${flower.cy})`}>
            <circle cx={-8} cy={0} r={6} fill={flower.petal} />
            <circle cx={8} cy={0} r={6} fill={flower.petal} />
            <circle cx={0} cy={-8} r={6} fill={flower.petal} />
            <circle cx={0} cy={8} r={6} fill={flower.petal} />
            <circle cx={0} cy={0} r={5} fill={flower.center} />
          </g>
        ))}
      </g>
    </svg>
  );
};
