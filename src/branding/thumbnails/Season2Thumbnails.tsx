import React from "react";
import { Img, staticFile } from "remotion";
import { HostMila } from "../../assets/characters/HostMila";
import { SidekickBobo } from "../../assets/characters/SidekickBobo";
import { BRAND_PALETTE } from "../../design/brandTheme";
import { PALETTE, STROKE } from "../../design/palette";
import { EpisodeThumbnailFrame } from "./EpisodeThumbnailFrame";

type ThumbSvgCardProps = {
  publicPath: string;
  size: number;
  left: number;
  bottom: number;
  rotateDeg?: number;
  accentColor?: string;
  zIndex?: number;
};

/**
 * Kartu properti SVG pastel lembut berbasis `staticFile()` (portabel Windows & Linux Colab).
 */
const ThumbSvgCard: React.FC<ThumbSvgCardProps> = ({
  publicPath,
  size,
  left,
  bottom,
  rotateDeg = 0,
  accentColor = BRAND_PALETTE.butterSun,
  zIndex = 3,
}) => (
  <div
    style={{
      position: "absolute",
      left,
      bottom,
      width: size + 24,
      height: size + 24,
      borderRadius: 28,
      backgroundColor: "rgba(255, 252, 245, 0.94)",
      border: `3.5px solid ${STROKE.color}`,
      boxShadow: `0 5px 0 ${accentColor}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transform: `rotate(${rotateDeg}deg)`,
      zIndex,
    }}
  >
    <Img
      src={staticFile(publicPath)}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
      }}
    />
  </div>
);

/**
 * Thumbnail Season 2 Episode 1: Mengenal Anggota Tubuh
 */
export const ThumbnailS2E1: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={1}
      badgeLabel="SEASON 2 • EP 1"
      background="playroom"
      headline="Anggota Tubuh"
      headlineSize={74}
      topicPill="MATA • HIDUNG • TELINGA • TANGAN • KAKI"
      accentColor={BRAND_PALETTE.butterSun}
      topicPillColor={BRAND_PALETTE.morningCream}
    >
      <div style={{ position: "absolute", left: 36, bottom: 20, zIndex: 5 }}>
        <HostMila
          expression="happy"
          mouthState="openSmall"
          handPose="point"
          width={300}
          height={354}
        />
      </div>

      {/* 5 ikon anggota tubuh tersusun melengkung lega di tengah */}
      <ThumbSvgCard
        publicPath="svg/s2/ep1/body-eyes.svg"
        size={116}
        left={368}
        bottom={240}
        rotateDeg={-6}
        accentColor={PALETTE.accents.butterYellow}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep1/body-nose.svg"
        size={116}
        left={520}
        bottom={276}
        rotateDeg={-2}
        accentColor={BRAND_PALETTE.peachDawn}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep1/body-ears.svg"
        size={116}
        left={674}
        bottom={276}
        rotateDeg={3}
        accentColor={PALETTE.accents.powderBlue}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep1/body-hands.svg"
        size={122}
        left={436}
        bottom={76}
        rotateDeg={-4}
        accentColor={BRAND_PALETTE.softSage}
        zIndex={4}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep1/body-feet.svg"
        size={122}
        left={616}
        bottom={76}
        rotateDeg={5}
        accentColor={PALETTE.accents.lavenderMist}
        zIndex={4}
      />

      <div style={{ position: "absolute", right: 82, bottom: 52, zIndex: 5 }}>
        <SidekickBobo
          expression="happy"
          bodyPose="clap"
          width={254}
          height={261}
        />
      </div>
    </EpisodeThumbnailFrame>
  );
};

/**
 * Thumbnail Season 2 Episode 2: Ayo Bergerak Pelan!
 */
export const ThumbnailS2E2: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={2}
      badgeLabel="SEASON 2 • EP 2"
      background="playroom"
      headline="Ayo Bergerak!"
      headlineSize={74}
      topicPill="TEPUK • LAMBAI • HENTAK • ANGGUK"
      accentColor={BRAND_PALETTE.peachDawn}
      topicPillColor={BRAND_PALETTE.butterSun}
    >
      <div style={{ position: "absolute", left: 36, bottom: 20, zIndex: 5 }}>
        <HostMila
          expression="happy"
          mouthState="openSmall"
          handPose="wave"
          width={300}
          height={354}
        />
      </div>

      {/* Ikon gerak motorik pelan di tengah */}
      <ThumbSvgCard
        publicPath="svg/s2/ep2/action-clap.svg"
        size={134}
        left={384}
        bottom={240}
        rotateDeg={-6}
        accentColor={BRAND_PALETTE.peachDawn}
        zIndex={4}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep2/action-wave.svg"
        size={134}
        left={562}
        bottom={264}
        rotateDeg={0}
        accentColor={PALETTE.accents.powderBlue}
        zIndex={4}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep2/action-stomp.svg"
        size={134}
        left={736}
        bottom={234}
        rotateDeg={6}
        accentColor={BRAND_PALETTE.softSage}
        zIndex={4}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep2/action-nod.svg"
        size={118}
        left={468}
        bottom={66}
        rotateDeg={-3}
        accentColor={BRAND_PALETTE.butterSun}
        zIndex={3}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep2/action-shake.svg"
        size={118}
        left={654}
        bottom={66}
        rotateDeg={4}
        accentColor={PALETTE.accents.lavenderMist}
        zIndex={3}
      />

      <div style={{ position: "absolute", right: 82, bottom: 52, zIndex: 5 }}>
        <SidekickBobo
          expression="laughing"
          bodyPose="jump"
          width={254}
          height={261}
        />
      </div>
    </EpisodeThumbnailFrame>
  );
};

/**
 * Thumbnail Season 2 Episode 3: Mengenal Pancaindra
 */
export const ThumbnailS2E3: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={3}
      badgeLabel="SEASON 2 • EP 3"
      background="playroom"
      headline="Mengenal Pancaindra"
      headlineSize={66}
      topicPill="MELIHAT • MENDENGAR • MENCIUM • MERABA"
      accentColor={BRAND_PALETTE.softSage}
      topicPillColor={BRAND_PALETTE.morningCream}
    >
      <div style={{ position: "absolute", left: 36, bottom: 20, zIndex: 5 }}>
        <HostMila
          expression="curious"
          mouthState="openSmall"
          handPose="point"
          width={300}
          height={354}
        />
      </div>

      {/* 4 objek pancaindra utama di tengah */}
      <ThumbSvgCard
        publicPath="svg/s2/ep3/sense-butterfly.svg"
        size={134}
        left={392}
        bottom={244}
        rotateDeg={-7}
        accentColor={BRAND_PALETTE.butterSun}
        zIndex={4}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep3/sense-bell.svg"
        size={134}
        left={584}
        bottom={256}
        rotateDeg={5}
        accentColor={PALETTE.accents.powderBlue}
        zIndex={4}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep3/sense-flower.svg"
        size={128}
        left={430}
        bottom={68}
        rotateDeg={-4}
        accentColor={BRAND_PALETTE.peachDawn}
        zIndex={3}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep3/sense-cotton.svg"
        size={128}
        left={616}
        bottom={68}
        rotateDeg={4}
        accentColor={BRAND_PALETTE.softSage}
        zIndex={3}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep3/sense-wood.svg"
        size={112}
        left={764}
        bottom={196}
        rotateDeg={7}
        accentColor={PALETTE.environment.warmSoil}
        zIndex={3}
      />

      <div style={{ position: "absolute", right: 82, bottom: 52, zIndex: 5 }}>
        <SidekickBobo
          expression="curious"
          bodyPose="peek"
          width={254}
          height={261}
        />
      </div>
    </EpisodeThumbnailFrame>
  );
};

/**
 * Thumbnail Season 2 Episode 4: Permainan Cermin
 */
export const ThumbnailS2E4: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={4}
      badgeLabel="SEASON 2 • EP 4"
      background="playroom"
      headline="Permainan Cermin"
      headlineSize={70}
      topicPill="TIRU GERAK LAMBAT"
      accentColor={PALETTE.accents.powderBlue}
      topicPillColor={BRAND_PALETTE.butterSun}
    >
      {/* Mila di sisi kiri melambai ke cermin */}
      <div style={{ position: "absolute", left: 66, bottom: 24, zIndex: 5 }}>
        <HostMila
          expression="happy"
          mouthState="openSmall"
          handPose="wave"
          width={304}
          height={358}
        />
      </div>

      {/* Bingkai Cermin Kayu Pastel besar di tengah panggung */}
      <div
        style={{
          position: "absolute",
          left: 484,
          bottom: 44,
          width: 312,
          height: 396,
          zIndex: 4,
        }}
      >
        <Img
          src={staticFile("svg/s2/ep4/mirror-frame.svg")}
          style={{ width: 312, height: 396, objectFit: "contain" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={staticFile("svg/s2/ep4/mirror-hands-up.svg")}
            style={{ width: 174, height: 174, objectFit: "contain" }}
          />
        </div>
      </div>

      {/* Dua ikon gerak cermin kecil di sisi kanan/kiri atas cermin */}
      <ThumbSvgCard
        publicPath="svg/s2/ep4/mirror-nose-cue.svg"
        size={96}
        left={354}
        bottom={272}
        rotateDeg={-8}
        accentColor={BRAND_PALETTE.peachDawn}
        zIndex={3}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep4/mirror-wave.svg"
        size={96}
        left={808}
        bottom={272}
        rotateDeg={8}
        accentColor={BRAND_PALETTE.softSage}
        zIndex={3}
      />

      {/* Bobo di kanan menghadap cermin (flip kiri) meniru gerak Mila */}
      <div
        style={{
          position: "absolute",
          right: 90,
          bottom: 52,
          zIndex: 5,
          transform: "scaleX(-1)",
        }}
      >
        <SidekickBobo
          expression="happy"
          bodyPose="jump"
          width={256}
          height={263}
        />
      </div>
    </EpisodeThumbnailFrame>
  );
};

/**
 * Thumbnail Season 2 Episode 5: Warna & Bentuk Nyata
 */
export const ThumbnailS2E5: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={5}
      badgeLabel="SEASON 2 • EP 5"
      background="playroom"
      headline="Warna & Bentuk Nyata"
      headlineSize={64}
      topicPill="LINGKARAN • PERSEGI • SEGITIGA"
      accentColor={PALETTE.accents.lavenderMist}
      topicPillColor={BRAND_PALETTE.peachDawn}
    >
      <div style={{ position: "absolute", left: 36, bottom: 20, zIndex: 5 }}>
        <HostMila
          expression="proud"
          mouthState="openSmall"
          handPose="point"
          width={300}
          height={354}
        />
      </div>

      {/* Baris atas: Siluet bentuk -> Benda Nyata (Jam & Semangka) */}
      <ThumbSvgCard
        publicPath="svg/s2/ep5/shape-circle-yellow.svg"
        size={112}
        left={374}
        bottom={264}
        rotateDeg={-5}
        accentColor={BRAND_PALETTE.butterSun}
        zIndex={3}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep5/real-wall-clock.svg"
        size={128}
        left={516}
        bottom={256}
        rotateDeg={3}
        accentColor={BRAND_PALETTE.butterSun}
        zIndex={4}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep5/real-watermelon-slice.svg"
        size={128}
        left={696}
        bottom={256}
        rotateDeg={6}
        accentColor={PALETTE.accents.coralRose}
        zIndex={4}
      />

      {/* Baris bawah: Bantal Sofa (Persegi) & Buku Cerita (Persegi Panjang) */}
      <ThumbSvgCard
        publicPath="svg/s2/ep5/real-sofa-pillow.svg"
        size={128}
        left={430}
        bottom={66}
        rotateDeg={-4}
        accentColor={PALETTE.accents.powderBlue}
        zIndex={4}
      />
      <ThumbSvgCard
        publicPath="svg/s2/ep5/real-storybook.svg"
        size={134}
        left={622}
        bottom={66}
        rotateDeg={4}
        accentColor={BRAND_PALETTE.softSage}
        zIndex={4}
      />

      <div style={{ position: "absolute", right: 82, bottom: 52, zIndex: 5 }}>
        <SidekickBobo
          expression="laughing"
          bodyPose="clap"
          width={254}
          height={261}
        />
      </div>
    </EpisodeThumbnailFrame>
  );
};
