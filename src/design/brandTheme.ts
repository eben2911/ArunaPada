import { loadFont } from "@remotion/google-fonts/Fredoka";

/**
 * Muat font bulat ramah anak Fredoka (SemiBold 600 & Bold 700).
 * Pemanggilan `loadFont` di level modul otomatis mendaftarkan delayRender Remotion
 * sehingga font terjamin termuat sebelum `remotion still` atau render video menangkap frame.
 */
const fredokaFont = loadFont("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

/**
 * Palet fajar lembut resmi channel YouTube "Aruna Pada" ("Langkah Fajar").
 * Dirancang 100% harmonis dengan palet low-stimulation di `src/design/palette.ts`.
 */
export const BRAND_PALETTE = {
  /** Persik/koral fajar hangat */
  peachDawn: "#F6A992",
  /** Kuning mentega pastel matahari pagi */
  butterSun: "#FFE08A",
  /** Latar krem pagi lembut (tanpa putih menyilaukan) */
  morningCream: "#FFF8EE",
  /** Hijau sage bukit & pijakan tenang */
  softSage: "#B8D8BA",
  /** Cokelat kakao lembut untuk outline & teks (tanpa hitam pekat) */
  cocoaInk: "#5C4742",

  /** Warna pendukung turunan fajar yang tetap lembut & konsisten */
  support: {
    dawnSkyTop: "#FCE8DC",
    dawnSkyMid: "#FFF2E2",
    dawnGlow: "#FFF0C2",
    sageHillBack: "#CEE3CB",
    sageHillDeep: "#A2C8A5",
    cloudSoft: "#FFFDF9",
    mutedCocoa: "#856E67",
    guideCoral: "#E07A68",
    guideSage: "#6E9E75",
  },
} as const;

export const BRAND_STROKE = {
  color: BRAND_PALETTE.cocoaInk,
  lineCap: "round" as const,
  lineJoin: "round" as const,
  width: {
    fine: 2.8,
    standard: 6,
    outer: 7,
  },
} as const;

export const BRAND_TYPOGRAPHY = {
  fontFamily: `${fredokaFont.fontFamily}, 'Nunito', 'Quicksand', 'Segoe UI Rounded', ui-rounded, sans-serif`,
  weights: {
    semibold: 600,
    bold: 700,
  },
  channelName: "Aruna Pada",
  tagline: "Langkah Kecil, Belajar Pelan",
  bannerTagline: "Langkah Kecil, Belajar Pelan • Bersama Mila & Bobo",
} as const;

/**
 * Dimensi resmi aset branding YouTube & area amannya.
 */
export const YOUTUBE_BRAND_SPECS = {
  avatar: {
    width: 800,
    height: 800,
    safeRatio: 0.72,
    safeDiameter: Math.round(800 * 0.72), // 576 px
  },
  banner: {
    width: 2560,
    height: 1440,
    safeWidth: 1546,
    safeHeight: 423,
    safeLeft: (2560 - 1546) / 2, // 507 px
    safeTop: Math.round((1440 - 423) / 2), // 509 px
    desktopBandHeight: 423,
  },
  watermark: {
    width: 150,
    height: 150,
  },
} as const;
