import React from "react";
import { Img, staticFile } from "remotion";
import { HostMila } from "../assets/characters/HostMila";
import { SidekickBobo } from "../assets/characters/SidekickBobo";
import { EpisodeThumbnailFrame } from "../branding/thumbnails/EpisodeThumbnailFrame";
import { BRAND_PALETTE } from "../design/brandTheme";
import { PALETTE, STROKE } from "../design/palette";

type ThumbCardProps = {
  publicPath: string;
  width: number;
  height: number;
  left: number;
  bottom: number;
  rotateDeg?: number;
  accentColor: string;
  zIndex?: number;
};

const S3ThumbCard: React.FC<ThumbCardProps> = ({
  publicPath,
  width,
  height,
  left,
  bottom,
  rotateDeg = 0,
  accentColor,
  zIndex = 3,
}) => (
  <div
    style={{
      position: "absolute",
      left,
      bottom,
      width: width + 22,
      height: height + 22,
      borderRadius: 26,
      backgroundColor: "rgba(255, 252, 246, 0.95)",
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
      style={{ width, height, objectFit: "contain" }}
    />
  </div>
);

/**
 * Thumbnail Season 3 Episode 1: Mengenal Nama Kendaraan
 */
export const ThumbnailS3E1: React.FC = () => (
  <EpisodeThumbnailFrame
    episodeNumber={1}
    badgeLabel="SEASON 3 • EP 1"
    background="park"
    headline="Nama Kendaraan"
    headlineSize={72}
    topicPill="MOBIL • BUS • KERETA • SEPEDA • PESAWAT"
    accentColor={PALETTE.accents.coralRose}
    topicPillColor={BRAND_PALETTE.butterSun}
  >
    <div style={{ position: "absolute", left: 34, bottom: 20, zIndex: 5 }}>
      <HostMila
        expression="happy"
        mouthState="openSmall"
        handPose="point"
        width={296}
        height={349}
      />
    </div>

    <S3ThumbCard
      publicPath="svg/s3/ep1/pesawat.svg"
      width={158}
      height={110}
      left={520}
      bottom={294}
      rotateDeg={-3}
      accentColor={PALETTE.accents.lavenderMist}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep1/mobil.svg"
      width={148}
      height={106}
      left={354}
      bottom={196}
      rotateDeg={-5}
      accentColor={PALETTE.accents.coralRose}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep1/bus.svg"
      width={152}
      height={106}
      left={714}
      bottom={196}
      rotateDeg={5}
      accentColor={BRAND_PALETTE.butterSun}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep1/kereta_api.svg"
      width={176}
      height={114}
      left={404}
      bottom={54}
      rotateDeg={-2}
      accentColor={PALETTE.accents.powderBlue}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep1/sepeda.svg"
      width={148}
      height={106}
      left={628}
      bottom={54}
      rotateDeg={4}
      accentColor={BRAND_PALETTE.softSage}
      zIndex={4}
    />

    <div style={{ position: "absolute", right: 78, bottom: 52, zIndex: 5 }}>
      <SidekickBobo
        expression="laughing"
        bodyPose="jump"
        width={250}
        height={257}
      />
    </div>
  </EpisodeThumbnailFrame>
);

/**
 * Thumbnail Season 3 Episode 2: Lampu Lalu Lintas & Zebra Cross
 */
export const ThumbnailS3E2: React.FC = () => (
  <EpisodeThumbnailFrame
    episodeNumber={2}
    badgeLabel="SEASON 3 • EP 2"
    background="park"
    headline="Lampu Lalu Lintas"
    headlineSize={68}
    topicPill="MERAH • KUNING • HIJAU • ZEBRA CROSS"
    accentColor={BRAND_PALETTE.butterSun}
    topicPillColor={BRAND_PALETTE.morningCream}
  >
    <div style={{ position: "absolute", left: 34, bottom: 20, zIndex: 5 }}>
      <HostMila
        expression="happy"
        mouthState="openSmall"
        handPose="wave"
        width={296}
        height={349}
      />
    </div>

    <S3ThumbCard
      publicPath="svg/s3/ep2/lampu_merah.svg"
      width={102}
      height={156}
      left={368}
      bottom={210}
      rotateDeg={-6}
      accentColor={PALETTE.accents.coralRose}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep2/lampu_kuning.svg"
      width={102}
      height={156}
      left={520}
      bottom={232}
      rotateDeg={0}
      accentColor={BRAND_PALETTE.butterSun}
      zIndex={5}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep2/lampu_hijau.svg"
      width={102}
      height={156}
      left={672}
      bottom={210}
      rotateDeg={6}
      accentColor={BRAND_PALETTE.softSage}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep2/zebra_cross.svg"
      width={214}
      height={128}
      left={436}
      bottom={48}
      rotateDeg={-2}
      accentColor={PALETTE.accents.powderBlue}
      zIndex={3}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep2/rambu_pejalan_kaki.svg"
      width={108}
      height={138}
      left={696}
      bottom={48}
      rotateDeg={4}
      accentColor={PALETTE.accents.powderBlue}
      zIndex={4}
    />

    <div style={{ position: "absolute", right: 78, bottom: 52, zIndex: 5 }}>
      <SidekickBobo
        expression="curious"
        bodyPose="peek"
        width={250}
        height={257}
      />
    </div>
  </EpisodeThumbnailFrame>
);

/**
 * Thumbnail Season 3 Episode 3: Pekerjaan dari Seragam
 */
export const ThumbnailS3E3: React.FC = () => (
  <EpisodeThumbnailFrame
    episodeNumber={3}
    badgeLabel="SEASON 3 • EP 3"
    background="playroom"
    headline="Pekerjaan & Seragam"
    headlineSize={66}
    topicPill="DOKTER • PEMADAM • KOKI • POLISI"
    accentColor={BRAND_PALETTE.peachDawn}
    topicPillColor={BRAND_PALETTE.butterSun}
  >
    <div style={{ position: "absolute", left: 28, bottom: 20, zIndex: 5 }}>
      <HostMila
        expression="proud"
        mouthState="openSmall"
        handPose="point"
        width={290}
        height={342}
      />
    </div>

    {/* 4 Sosok Karakter Profesi Utuh berjejer rapi */}
    <S3ThumbCard
      publicPath="svg/s3/ep3/dokter.svg"
      width={132}
      height={172}
      left={344}
      bottom={196}
      rotateDeg={-5}
      accentColor={BRAND_PALETTE.softSage}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep3/pemadam.svg"
      width={132}
      height={172}
      left={520}
      bottom={216}
      rotateDeg={2}
      accentColor={PALETTE.accents.coralRose}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep3/koki.svg"
      width={132}
      height={172}
      left={418}
      bottom={38}
      rotateDeg={-3}
      accentColor={BRAND_PALETTE.butterSun}
      zIndex={5}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep3/polisi.svg"
      width={132}
      height={172}
      left={606}
      bottom={38}
      rotateDeg={4}
      accentColor={PALETTE.accents.powderBlue}
      zIndex={5}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep3/alat_stetoskop.svg"
      width={106}
      height={106}
      left={714}
      bottom={222}
      rotateDeg={7}
      accentColor={BRAND_PALETTE.softSage}
      zIndex={3}
    />

    <div style={{ position: "absolute", right: 76, bottom: 52, zIndex: 5 }}>
      <SidekickBobo
        expression="happy"
        bodyPose="clap"
        width={248}
        height={255}
      />
    </div>
  </EpisodeThumbnailFrame>
);

/**
 * Thumbnail Season 3 Episode 4: Tempat Umum & Fungsinya
 */
export const ThumbnailS3E4: React.FC = () => (
  <EpisodeThumbnailFrame
    episodeNumber={4}
    badgeLabel="SEASON 3 • EP 4"
    background="park"
    headline="Tempat Umum"
    headlineSize={74}
    topicPill="TAMAN • PASAR • KLINIK • PERPUSTAKAAN"
    accentColor={BRAND_PALETTE.softSage}
    topicPillColor={BRAND_PALETTE.morningCream}
  >
    <div style={{ position: "absolute", left: 32, bottom: 20, zIndex: 5 }}>
      <HostMila
        expression="happy"
        mouthState="openSmall"
        handPose="wave"
        width={294}
        height={347}
      />
    </div>

    <S3ThumbCard
      publicPath="svg/s3/ep4/taman_bermain.svg"
      width={200}
      height={138}
      left={360}
      bottom={234}
      rotateDeg={-4}
      accentColor={BRAND_PALETTE.softSage}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep4/pasar_buah.svg"
      width={200}
      height={138}
      left={604}
      bottom={234}
      rotateDeg={4}
      accentColor={BRAND_PALETTE.peachDawn}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep4/klinik_kesehatan.svg"
      width={200}
      height={138}
      left={390}
      bottom={54}
      rotateDeg={-3}
      accentColor={PALETTE.accents.powderBlue}
      zIndex={5}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep4/perpustakaan.svg"
      width={200}
      height={138}
      left={630}
      bottom={54}
      rotateDeg={3}
      accentColor={BRAND_PALETTE.butterSun}
      zIndex={5}
    />

    <div style={{ position: "absolute", right: 76, bottom: 52, zIndex: 5 }}>
      <SidekickBobo
        expression="happy"
        bodyPose="jump"
        width={248}
        height={255}
      />
    </div>
  </EpisodeThumbnailFrame>
);

/**
 * Thumbnail Season 3 Episode 5: Mengenal Alam
 */
export const ThumbnailS3E5: React.FC = () => (
  <EpisodeThumbnailFrame
    episodeNumber={5}
    badgeLabel="SEASON 3 • EP 5"
    background="park"
    headline="Mengenal Alam"
    headlineSize={74}
    topicPill="GUNUNG • SUNGAI • AIR TERJUN • DANAU • PANTAI"
    accentColor={PALETTE.accents.powderBlue}
    topicPillColor={BRAND_PALETTE.butterSun}
  >
    <div style={{ position: "absolute", left: 32, bottom: 20, zIndex: 5 }}>
      <HostMila
        expression="happy"
        mouthState="openSmall"
        handPose="point"
        width={294}
        height={347}
      />
    </div>

    <S3ThumbCard
      publicPath="svg/s3/ep5/gunung.svg"
      width={168}
      height={112}
      left={354}
      bottom={252}
      rotateDeg={-5}
      accentColor={BRAND_PALETTE.softSage}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep5/air_terjun.svg"
      width={168}
      height={112}
      left={544}
      bottom={276}
      rotateDeg={0}
      accentColor={PALETTE.accents.mintGreen}
      zIndex={5}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep5/sungai.svg"
      width={168}
      height={112}
      left={732}
      bottom={246}
      rotateDeg={5}
      accentColor={PALETTE.accents.powderBlue}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep5/danau.svg"
      width={186}
      height={122}
      left={416}
      bottom={58}
      rotateDeg={-3}
      accentColor={PALETTE.accents.lavenderMist}
      zIndex={4}
    />
    <S3ThumbCard
      publicPath="svg/s3/ep5/pantai.svg"
      width={186}
      height={122}
      left={642}
      bottom={58}
      rotateDeg={3}
      accentColor={BRAND_PALETTE.peachDawn}
      zIndex={4}
    />

    <div style={{ position: "absolute", right: 76, bottom: 52, zIndex: 5 }}>
      <SidekickBobo
        expression="laughing"
        bodyPose="clap"
        width={248}
        height={255}
      />
    </div>
  </EpisodeThumbnailFrame>
);
