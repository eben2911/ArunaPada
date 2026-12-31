import React from "react";
import { HostMila } from "../../assets/characters/HostMila";
import { SidekickBobo } from "../../assets/characters/SidekickBobo";
import {
  Apple,
  Balloon,
  Banana,
  BeachBall,
  BlueBucket,
  Cat,
  ColorBall,
  Cow,
  Duck,
  Frog,
  GiftBox,
  PicnicBasket,
  PlushElephant,
  RubberDuck,
  SoapBubbles,
  Strawberry,
  ToyBox,
  ToyCar,
  Watermelon,
} from "../../assets/objects";
import { BRAND_PALETTE, BRAND_TYPOGRAPHY } from "../../design/brandTheme";
import { PALETTE, STROKE } from "../../design/palette";
import { EpisodeThumbnailFrame } from "./EpisodeThumbnailFrame";

/**
 * Thumbnail Episode 1: Kotak Kejutan Suara Hewan
 */
export const ThumbnailEpisode1: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={1}
      background="playroom"
      headline="Kotak Kejutan"
      headlineSize={74}
      topicPill="SUARA HEWAN!"
      accentColor={BRAND_PALETTE.butterSun}
      topicPillColor={BRAND_PALETTE.peachDawn}
    >
      {/* HostMila kiri menunjuk kotak kejutan */}
      <div style={{ position: "absolute", left: 36, bottom: 20, zIndex: 4 }}>
        <HostMila
          expression="surprised"
          mouthState="openSmall"
          handPose="point"
          width={304}
          height={358}
        />
      </div>

      {/* 4 Hewan mengintip ceria di sekeliling GiftBox terbuka di tengah */}
      <div
        style={{
          position: "absolute",
          left: 382,
          bottom: 248,
          transform: "rotate(-8deg)",
          zIndex: 3,
        }}
      >
        <Cat width={152} height={152} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 526,
          bottom: 280,
          transform: "rotate(-3deg)",
          zIndex: 3,
        }}
      >
        <Duck variant="yellow" width={144} height={144} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 658,
          bottom: 274,
          transform: "rotate(4deg)",
          zIndex: 3,
        }}
      >
        <Cow width={160} height={160} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 804,
          bottom: 234,
          transform: "rotate(9deg)",
          zIndex: 3,
        }}
      >
        <Frog width={136} height={136} />
      </div>

      {/* Kotak Kejutan terbuka besar di tengah bawah */}
      <div
        style={{
          position: "absolute",
          left: 506,
          bottom: 28,
          zIndex: 5,
        }}
      >
        <GiftBox isOpen width={274} height={274} />
      </div>

      {/* SidekickBobo kanan (aman kiri dari badge durasi YouTube di pojok kanan bawah) */}
      <div style={{ position: "absolute", right: 82, bottom: 52, zIndex: 4 }}>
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
 * Thumbnail Episode 2: Di Mana Bola Warna Bobo?
 */
export const ThumbnailEpisode2: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={2}
      background="park"
      headline="Di Mana Bola Warna?"
      headlineSize={68}
      topicPill="MERAH • KUNING • BIRU • HIJAU"
      accentColor={PALETTE.accents.powderBlue}
      topicPillColor={BRAND_PALETTE.morningCream}
    >
      {/* HostMila kiri menunjuk bola warna */}
      <div style={{ position: "absolute", left: 36, bottom: 20, zIndex: 4 }}>
        <HostMila
          expression="happy"
          mouthState="openSmall"
          handPose="point"
          width={304}
          height={358}
        />
      </div>

      {/* Objek penyembunyi pendukung di belakang */}
      <div style={{ position: "absolute", left: 368, bottom: 56, zIndex: 2 }}>
        <BlueBucket width={144} height={144} />
      </div>
      <div style={{ position: "absolute", left: 576, bottom: 64, zIndex: 2 }}>
        <Apple width={126} height={126} />
      </div>
      <div style={{ position: "absolute", left: 742, bottom: 62, zIndex: 2 }}>
        <RubberDuck width={134} height={134} />
      </div>

      {/* 4 Bola Warna besar melengkung ceria di tengah */}
      <div
        style={{
          position: "absolute",
          left: 386,
          bottom: 204,
          zIndex: 5,
        }}
      >
        <ColorBall color="red" width={132} height={132} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 516,
          bottom: 254,
          zIndex: 5,
        }}
      >
        <ColorBall color="yellow" width={132} height={132} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 650,
          bottom: 254,
          zIndex: 5,
        }}
      >
        <ColorBall color="blue" width={132} height={132} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 780,
          bottom: 204,
          zIndex: 5,
        }}
      >
        <ColorBall color="green" width={132} height={132} />
      </div>

      {/* SidekickBobo mengintip lucu di kanan */}
      <div style={{ position: "absolute", right: 82, bottom: 52, zIndex: 4 }}>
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
 * Thumbnail Episode 3: Ayo Bereskan Mainan! (Besar & Kecil)
 */
export const ThumbnailEpisode3: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={3}
      background="playroom"
      headline="Ayo Bereskan Mainan!"
      headlineSize={66}
      topicPill="BESAR & KECIL"
      accentColor={BRAND_PALETTE.softSage}
      topicPillColor={BRAND_PALETTE.butterSun}
    >
      {/* HostMila kiri bangga menunjuk kotak mainan */}
      <div style={{ position: "absolute", left: 36, bottom: 20, zIndex: 4 }}>
        <HostMila
          expression="proud"
          mouthState="openSmall"
          handPose="point"
          width={304}
          height={358}
        />
      </div>

      {/* Sisi tengah-kiri: Mainan BESAR + Kotak BESAR */}
      <div
        style={{
          position: "absolute",
          left: 368,
          bottom: 214,
          transform: "rotate(-6deg)",
          zIndex: 3,
        }}
      >
        <PlushElephant width={208} height={208} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 540,
          bottom: 224,
          zIndex: 3,
        }}
      >
        <BeachBall width={132} height={132} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 392,
          bottom: 34,
          zIndex: 5,
        }}
      >
        <ToyBox size="large" width={250} height={205} />
      </div>

      {/* Sisi tengah-kanan: Mainan KECIL + Kotak KECIL (kontras ukuran jelas!) */}
      <div
        style={{
          position: "absolute",
          left: 706,
          bottom: 186,
          transform: "rotate(-5deg)",
          zIndex: 3,
        }}
      >
        <ToyCar width={116} height={116} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 814,
          bottom: 186,
          transform: "rotate(6deg)",
          zIndex: 3,
        }}
      >
        <RubberDuck width={104} height={104} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 724,
          bottom: 42,
          zIndex: 5,
        }}
      >
        <ToyBox size="small" width={172} height={142} />
      </div>

      {/* SidekickBobo kanan bertepuk tangan senang */}
      <div style={{ position: "absolute", right: 82, bottom: 52, zIndex: 4 }}>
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

/**
 * Thumbnail Episode 4: Perut Bobo Lapar! (Berhitung 1-4 & Buah)
 */
export const ThumbnailEpisode4: React.FC = () => {
  const numbers: ReadonlyArray<{ n: string; left: number; bottom: number; fill: string }> = [
    { n: "1", left: 416, bottom: 368, fill: BRAND_PALETTE.softSage },
    { n: "2", left: 542, bottom: 396, fill: BRAND_PALETTE.butterSun },
    { n: "3", left: 678, bottom: 396, fill: BRAND_PALETTE.peachDawn },
    { n: "4", left: 804, bottom: 368, fill: PALETTE.accents.blushPink },
  ];

  return (
    <EpisodeThumbnailFrame
      episodeNumber={4}
      background="park"
      headline="Perut Bobo Lapar!"
      headlineSize={72}
      topicPill="BERHITUNG 1 • 2 • 3 • 4"
      accentColor={BRAND_PALETTE.peachDawn}
      topicPillColor={PALETTE.accents.mintGreen}
    >
      {/* HostMila kiri melambai ramah */}
      <div style={{ position: "absolute", left: 36, bottom: 20, zIndex: 4 }}>
        <HostMila
          expression="happy"
          mouthState="openSmall"
          handPose="wave"
          width={304}
          height={358}
        />
      </div>

      {/* 4 Lencana Angka Pastel 1, 2, 3, 4 melengkung lembut */}
      {numbers.map((item) => (
        <div
          key={item.n}
          style={{
            position: "absolute",
            left: item.left,
            bottom: item.bottom,
            width: 56,
            height: 56,
            borderRadius: "50%",
            backgroundColor: item.fill,
            border: `3.5px solid ${STROKE.color}`,
            boxShadow: "0 4px 0 rgba(92, 71, 66, 0.22)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: BRAND_TYPOGRAPHY.fontFamily,
            fontSize: 32,
            fontWeight: BRAND_TYPOGRAPHY.weights.bold,
            color: BRAND_PALETTE.cocoaInk,
            zIndex: 6,
          }}
        >
          {item.n}
        </div>
      ))}

      {/* 4 Buah Segar (Semangka, Pisang, Apel, Stroberi) di atas keranjang piknik */}
      <div
        style={{
          position: "absolute",
          left: 376,
          bottom: 224,
          transform: "rotate(-8deg)",
          zIndex: 3,
        }}
      >
        <Watermelon width={144} height={144} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 510,
          bottom: 256,
          transform: "rotate(-6deg)",
          zIndex: 3,
        }}
      >
        <Banana width={132} height={132} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 644,
          bottom: 258,
          zIndex: 3,
        }}
      >
        <Apple width={124} height={124} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 768,
          bottom: 232,
          transform: "rotate(8deg)",
          zIndex: 3,
        }}
      >
        <Strawberry width={120} height={120} />
      </div>

      {/* Keranjang Piknik besar di tengah bawah */}
      <div
        style={{
          position: "absolute",
          left: 500,
          bottom: 32,
          zIndex: 5,
        }}
      >
        <PicnicBasket width={286} height={240} />
      </div>

      {/* SidekickBobo melompat gembira di kanan */}
      <div style={{ position: "absolute", right: 82, bottom: 52, zIndex: 4 }}>
        <SidekickBobo
          expression="happy"
          bodyPose="jump"
          width={254}
          height={261}
        />
      </div>
    </EpisodeThumbnailFrame>
  );
};

/**
 * Thumbnail Episode 5: Kenapa Bobo Sedih? (Mengenal Emosi)
 */
export const ThumbnailEpisode5: React.FC = () => {
  return (
    <EpisodeThumbnailFrame
      episodeNumber={5}
      background="playroom"
      headline="Kenapa Bobo Sedih?"
      headlineSize={70}
      topicPill="MENGENAL EMOSI"
      accentColor={PALETTE.accents.lavenderMist}
      topicPillColor={PALETTE.accents.powderBlue}
    >
      {/* HostMila kiri menghibur dengan lembut */}
      <div style={{ position: "absolute", left: 42, bottom: 20, zIndex: 4 }}>
        <HostMila
          expression="happy"
          mouthState="openSmall"
          handPose="wave"
          width={308}
          height={363}
        />
      </div>

      {/* Gelembung sabun lembut di belakang tengah */}
      <div
        style={{
          position: "absolute",
          left: 368,
          bottom: 210,
          opacity: 0.9,
          zIndex: 2,
        }}
      >
        <SoapBubbles width={196} height={196} />
      </div>

      {/* Balon meletus di tengah (cerita utama kenapa Bobo sedih) */}
      <div
        style={{
          position: "absolute",
          left: 492,
          bottom: 72,
          zIndex: 4,
        }}
      >
        <Balloon state="popped" width={224} height={290} />
      </div>

      {/* SidekickBobo besar di kanan-tengah dengan ekspresi sedih lembut (wrapper slump) */}
      <div
        style={{
          position: "absolute",
          right: 132,
          bottom: 52,
          zIndex: 5,
          transform: "rotate(-3.5deg) scale(1, 0.96)",
          transformOrigin: "center bottom",
        }}
      >
        <SidekickBobo
          expression="sad"
          bodyPose="idle"
          width={308}
          height={316}
        />
      </div>

      {/* Balon utuh kecil lembut di belakang kanan atas Bobo (kontras sebelum meletus) */}
      <div
        style={{
          position: "absolute",
          right: 52,
          bottom: 264,
          transform: "rotate(10deg)",
          opacity: 0.92,
          zIndex: 3,
        }}
      >
        <Balloon state="intact" width={128} height={166} />
      </div>
    </EpisodeThumbnailFrame>
  );
};
