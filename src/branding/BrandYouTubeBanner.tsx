import React from "react";
import { AbsoluteFill } from "remotion";
import { ArunaPadaLockup } from "../assets/branding/ArunaPadaLockup";
import { HostMila } from "../assets/characters/HostMila";
import { SidekickBobo } from "../assets/characters/SidekickBobo";
import {
  BRAND_PALETTE,
  BRAND_TYPOGRAPHY,
  YOUTUBE_BRAND_SPECS,
} from "../design/brandTheme";

export type BrandYouTubeBannerProps = {
  /** Tampilkan garis bantu Safe Area YouTube (1546x423 HP & 2560x423 Desktop) di Studio */
  showSafeAreaGuide?: boolean;
};

/**
 * Latar penuh 2560x1440 (Smart TV) bernuansa langit fajar krem-persik lembut,
 * awan pastel bulat, dan bukit hijau sage yang tenang dengan area tengah lapang.
 */
const DawnBannerBackground: React.FC = () => {
  const { width, height } = YOUTUBE_BRAND_SPECS.banner;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0 }}
      aria-label="Latar fajar pastel Aruna Pada"
    >
      <defs>
        <linearGradient id="banner-dawn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BRAND_PALETTE.support.dawnSkyTop} />
          <stop offset="34%" stopColor={BRAND_PALETTE.support.dawnSkyMid} />
          <stop offset="68%" stopColor={BRAND_PALETTE.morningCream} />
          <stop offset="100%" stopColor={BRAND_PALETTE.morningCream} />
        </linearGradient>

        <radialGradient id="banner-horizon-glow" cx="50%" cy="56%" r="48%">
          <stop
            offset="0%"
            stopColor={BRAND_PALETTE.butterSun}
            stopOpacity={0.32}
          />
          <stop
            offset="55%"
            stopColor={BRAND_PALETTE.peachDawn}
            stopOpacity={0.12}
          />
          <stop
            offset="100%"
            stopColor={BRAND_PALETTE.morningCream}
            stopOpacity={0}
          />
        </radialGradient>
      </defs>

      {/* Langit fajar krem-persik lembut 2560x1440 */}
      <rect width={width} height={height} fill="url(#banner-dawn-sky)" />
      <ellipse
        cx={width / 2}
        cy={780}
        rx={1080}
        ry={440}
        fill="url(#banner-horizon-glow)"
      />

      {/* Awan pastel bulat lembut di zona atas (TV) & tepi kiri-kanan (Desktop) */}
      <g fill={BRAND_PALETTE.support.cloudSoft}>
        {/* Awan atas kiri (Smart TV) */}
        <g transform="translate(260, 150)" opacity={0.92}>
          <circle cx={72} cy={78} r={54} />
          <circle cx={150} cy={54} r={72} />
          <circle cx={236} cy={68} r={58} />
          <circle cx={296} cy={84} r={44} />
          <rect x={64} y={76} width={236} height={54} rx={27} />
        </g>

        {/* Awan atas tengah-kanan (Smart TV) */}
        <g transform="translate(1780, 178)" opacity={0.9}>
          <circle cx={62} cy={70} r={48} />
          <circle cx={132} cy={48} r={64} />
          <circle cx={206} cy={64} r={52} />
          <circle cx={256} cy={78} r={38} />
          <rect x={58} y={70} width={202} height={46} rx={23} />
        </g>

        {/* Awan lembut kecil di sayap kiri desktop (di luar safe box 1546) */}
        <g transform="translate(86, 560)" opacity={0.86}>
          <circle cx={48} cy={56} r={36} />
          <circle cx={98} cy={42} r={46} />
          <circle cx={150} cy={54} r={38} />
          <rect x={44} y={54} width={110} height={36} rx={18} />
        </g>

        {/* Awan lembut kecil di sayap kanan desktop (di luar safe box 1546) */}
        <g transform="translate(2216, 548)" opacity={0.86}>
          <circle cx={46} cy={56} r={36} />
          <circle cx={98} cy={42} r={48} />
          <circle cx={152} cy={54} r={38} />
          <rect x={42} y={54} width={114} height={36} rx={18} />
        </g>
      </g>

      {/* Titik cahaya fajar mungil halus di langit atas (area TV, tidak ramai) */}
      <g fill={BRAND_PALETTE.butterSun} opacity={0.55}>
        <circle cx={980} cy={290} r={7} />
        <circle cx={1280} cy={220} r={9} />
        <circle cx={1580} cy={290} r={7} />
      </g>

      {/* Bukit hijau sage berlapis tenang (kurva kubik mulus tanpa lipatan tengah) */}
      {/* Lapis 1: Bukit jauh melengkung lembut di kiri & kanan */}
      <path
        d="M 0 806 C 360 726, 760 778, 1280 842 C 1800 778, 2200 726, 2560 802 L 2560 1440 L 0 1440 Z"
        fill={BRAND_PALETTE.support.sageHillBack}
        opacity={0.78}
      />

      {/* Lapis 2: Bukit hijau sage utama tempat pijakan Mila & Bobo di bawah safe area */}
      <path
        d="M 0 872 C 620 828, 1940 828, 2560 872 L 2560 1440 L 0 1440 Z"
        fill={BRAND_PALETTE.softSage}
      />

      {/* Lengkung highlight halus sepanjang bukit sage */}
      <path
        d="M 0 872 C 620 828, 1940 828, 2560 872"
        fill="none"
        stroke={BRAND_PALETTE.support.sageHillDeep}
        strokeWidth={4}
        opacity={0.55}
      />

      {/* Lapis 3: Bukit depan bawah khusus layar Smart TV */}
      <path
        d="M 0 1072 C 680 1012, 1880 1012, 2560 1072 L 2560 1440 L 0 1440 Z"
        fill={BRAND_PALETTE.support.sageHillBack}
        opacity={0.42}
      />

      {/* Sorotan pijakan krem pagi halus di bawah area tengah */}
      <ellipse
        cx={1280}
        cy={1220}
        rx={780}
        ry={130}
        fill={BRAND_PALETTE.morningCream}
        opacity={0.22}
      />

      {/* Bunga pastel mungil minimal hanya di sayap desktop & area bawah TV */}
      {[
        { cx: 240, cy: 904, petal: BRAND_PALETTE.morningCream, core: BRAND_PALETTE.butterSun },
        { cx: 342, cy: 1180, petal: BRAND_PALETTE.butterSun, core: BRAND_PALETTE.peachDawn },
        { cx: 2320, cy: 900, petal: BRAND_PALETTE.morningCream, core: BRAND_PALETTE.butterSun },
        { cx: 2210, cy: 1190, petal: BRAND_PALETTE.peachDawn, core: BRAND_PALETTE.butterSun },
        { cx: 760, cy: 1270, petal: BRAND_PALETTE.morningCream, core: BRAND_PALETTE.butterSun },
        { cx: 1800, cy: 1265, petal: BRAND_PALETTE.morningCream, core: BRAND_PALETTE.peachDawn },
      ].map((flower, idx) => (
        <g key={idx} transform={`translate(${flower.cx}, ${flower.cy})`}>
          <circle cx={-10} cy={0} r={7.5} fill={flower.petal} />
          <circle cx={10} cy={0} r={7.5} fill={flower.petal} />
          <circle cx={0} cy={-10} r={7.5} fill={flower.petal} />
          <circle cx={0} cy={10} r={7.5} fill={flower.petal} />
          <circle cx={0} cy={0} r={6} fill={flower.core} />
        </g>
      ))}
    </svg>
  );
};

/**
 * BrandYouTubeBanner (2560 x 1440 px) — Banner Channel YouTube "Aruna Pada".
 * Seluruh elemen utama berada di dalam Safe Area YouTube tengah (1546 x 423 px):
 * - Kiri: HostMila (`happy`, `wave`)
 * - Tengah: ArunaPadaLockup (`horizontal`, "Aruna Pada" + "Langkah Kecil, Belajar Pelan • Bersama Mila & Bobo")
 * - Kanan: SidekickBobo (`laughing`, `idle`)
 */
export const BrandYouTubeBanner: React.FC<BrandYouTubeBannerProps> = ({
  showSafeAreaGuide = false,
}) => {
  const { width, height, safeWidth, safeHeight, safeLeft, safeTop } =
    YOUTUBE_BRAND_SPECS.banner;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND_PALETTE.morningCream }}>
      {/* Latar penuh 2560 x 1440 untuk tampilan Smart TV & Desktop */}
      <DawnBannerBackground />

      {/* Kontainer Safe Area YouTube 1546 x 423 tepat di tengah */}
      <div
        style={{
          position: "absolute",
          left: safeLeft,
          top: safeTop,
          width: safeWidth,
          height: safeHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* HostMila di sisi kiri kotak aman */}
        <div
          style={{
            position: "absolute",
            left: 18,
            bottom: 16,
          }}
        >
          <HostMila
            expression="happy"
            mouthState="openSmall"
            isBlinking={false}
            handPose="wave"
            width={278}
            height={328}
          />
        </div>

        {/* ArunaPadaLockup horizontal di tengah kotak aman */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            marginBottom: 18,
          }}
        >
          <ArunaPadaLockup
            layout="horizontal"
            showTagline
            tagline={BRAND_TYPOGRAPHY.bannerTagline}
            showCircleBg
            iconSize={164}
            titleSize={94}
            taglineSize={25}
          />
        </div>

        {/* SidekickBobo di sisi kanan kotak aman */}
        <div
          style={{
            position: "absolute",
            right: 22,
            bottom: 18,
          }}
        >
          <SidekickBobo
            expression="laughing"
            isBlinking={false}
            bodyPose="idle"
            width={256}
            height={263}
          />
        </div>
      </div>

      {/* Garis bantu Safe Area YouTube opsional (HP 1546x423 & Desktop 2560x423) */}
      {showSafeAreaGuide && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          {/* Redup lembut area atas & bawah khusus Smart TV */}
          <rect
            x={0}
            y={0}
            width={width}
            height={safeTop}
            fill={BRAND_PALETTE.cocoaInk}
            opacity={0.12}
          />
          <rect
            x={0}
            y={safeTop + safeHeight}
            width={width}
            height={height - (safeTop + safeHeight)}
            fill={BRAND_PALETTE.cocoaInk}
            opacity={0.12}
          />

          {/* Garis bantu Desktop 2560 x 423 */}
          <rect
            x={2}
            y={safeTop}
            width={width - 4}
            height={safeHeight}
            fill="none"
            stroke={BRAND_PALETTE.support.guideSage}
            strokeWidth={4}
            strokeDasharray="18 12"
          />

          {/* Garis bantu Safe Area Semua Perangkat / HP 1546 x 423 */}
          <rect
            x={safeLeft}
            y={safeTop}
            width={safeWidth}
            height={safeHeight}
            fill="none"
            stroke={BRAND_PALETTE.support.guideCoral}
            strokeWidth={5}
            strokeDasharray="16 10"
          />

          {/* Label panduan Desktop */}
          <g transform={`translate(28, ${safeTop - 52})`}>
            <rect
              x={0}
              y={0}
              width={292}
              height={38}
              rx={19}
              fill={BRAND_PALETTE.morningCream}
              stroke={BRAND_PALETTE.support.guideSage}
              strokeWidth={3}
            />
            <text
              x={146}
              y={25}
              textAnchor="middle"
              fontFamily={BRAND_TYPOGRAPHY.fontFamily}
              fontSize={18}
              fontWeight={600}
              fill={BRAND_PALETTE.cocoaInk}
            >
              Desktop Safe Band (2560 × 423)
            </text>
          </g>

          {/* Label panduan Safe Area HP / Semua Perangkat */}
          <g transform={`translate(${safeLeft + 14}, ${safeTop - 52})`}>
            <rect
              x={0}
              y={0}
              width={430}
              height={38}
              rx={19}
              fill={BRAND_PALETTE.morningCream}
              stroke={BRAND_PALETTE.support.guideCoral}
              strokeWidth={3}
            />
            <text
              x={215}
              y={25}
              textAnchor="middle"
              fontFamily={BRAND_TYPOGRAPHY.fontFamily}
              fontSize={18}
              fontWeight={600}
              fill={BRAND_PALETTE.cocoaInk}
            >
              Safe Area HP & Semua Perangkat (1546 × 423)
            </text>
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};
