/**
 * Standar desain visual untuk video edukasi 2D anak usia < 4 tahun.
 * Gaya: pastel lembut, bersih, hangat, dan low-stimulation (tanpa neon/kontras tajam).
 * Format: YouTube 16:9, Full HD 1920x1080, 30 fps.
 */

export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
  aspectRatio: "16:9",
} as const;

/**
 * Konstanta safe-area 10% di setiap sisi untuk kenyamanan tampilan TV & YouTube
 * (melindungi konten penting dari overscan TV, tombol player, dan overlay UI).
 */
const SAFE_AREA_MARGIN_PERCENT = 0.1;
const SAFE_AREA_MARGIN_X = Math.round(
  VIDEO_CONFIG.width * SAFE_AREA_MARGIN_PERCENT,
); // 192 px
const SAFE_AREA_MARGIN_Y = Math.round(
  VIDEO_CONFIG.height * SAFE_AREA_MARGIN_PERCENT,
); // 108 px

export const SAFE_AREA = {
  marginPercent: SAFE_AREA_MARGIN_PERCENT,
  marginX: SAFE_AREA_MARGIN_X,
  marginY: SAFE_AREA_MARGIN_Y,
  left: SAFE_AREA_MARGIN_X,
  top: SAFE_AREA_MARGIN_Y,
  right: VIDEO_CONFIG.width - SAFE_AREA_MARGIN_X, // 1728 px
  bottom: VIDEO_CONFIG.height - SAFE_AREA_MARGIN_Y, // 972 px
  width: VIDEO_CONFIG.width - SAFE_AREA_MARGIN_X * 2, // 1536 px
  height: VIDEO_CONFIG.height - SAFE_AREA_MARGIN_Y * 2, // 864 px
  centerX: VIDEO_CONFIG.width / 2, // 960 px
  centerY: VIDEO_CONFIG.height / 2, // 540 px
} as const;

/**
 * Palet warna pastel ramah balita (low-stimulation).
 * - Menghindari putih murni (#FFFFFF) yang menyilaukan; diganti krem hangat.
 * - Menghindari hitam murni (#000000) yang keras; diganti cokelat keabuan lembut.
 * - Saturasi ditahan agar nyaman dipandang dalam durasi belajar balita.
 */
export const PALETTE = {
  neutral: {
    canvasCream: "#FAF6EE", // Latar kanvas utama (hangat & tidak silau)
    softPaper: "#F3ECE1", // Permukaan panel/kartu lembut
    warmSand: "#E6DBC8", // Garis pemisah / aksen hangat
    cloudWhite: "#FDFBF7", // Awan / sorotan lembut
    outlineInk: "#5C534A", // Warna garis outline & teks utama (lembut)
    mutedInk: "#877D73", // Warna teks pendukung / label sekunder
  },
  environment: {
    skyBlue: "#CFE5F5", // Langit pagi lembut
    skyHorizon: "#E3F0F9", // Langit dekat horizon
    meadowGreen: "#C4DEC3", // Padang rumput pastel
    leafSage: "#9FC4A0", // Dedaunan & semak lembut
    softWater: "#BBDCE6", // Sungai / kolam tenang
    warmSoil: "#D9C3AC", // Tanah / jalan setapak
    sunlightButter: "#F7E3A8", // Sinar matahari hangat
  },
  accents: {
    coralRose: "#E89D93", // Merah koral lembut
    peachApricot: "#F2BC94", // Oranye persik lembut
    butterYellow: "#F5DC93", // Kuning mentega hangat
    mintGreen: "#A9D6B5", // Hijau mint pastel
    powderBlue: "#9CC5E3", // Biru langit pastel
    lavenderMist: "#C7B8DE", // Ungu lavender pastel
    blushPink: "#F0C4CC", // Merah muda lembut
  },
  character: {
    skinWarmLight: "#F4D7C0",
    skinWarmMedium: "#E0B492",
    skinWarmDeep: "#B58463",
    cheekBlush: "#EEB6B6",
    hairCocoa: "#6D584B",
    hairCaramel: "#A68263",
  },
} as const;

/**
 * Standar ketebalan garis outline yang lembut dan seragam untuk semua komponen SVG.
 * Gunakan strokeLinecap="round" dan strokeLinejoin="round" agar bentuk selalu ramah anak.
 */
export const STROKE = {
  color: PALETTE.neutral.outlineInk,
  softColor: "#7C7267",
  lineCap: "round" as const,
  lineJoin: "round" as const,
  width: {
    background: 2.5, // Garis halus untuk elemen latar belakang
    subtle: 3, // Detail ringan (lipatan pakaian, tekstur kecil)
    standard: 5, // Garis seragam utama untuk karakter & objek fokus
    emphasis: 7, // Kontur objek besar / bingkai penekanan
  },
} as const;

/**
 * Helper properti SVG untuk garis outline standar agar konsisten di seluruh aset.
 */
export const getOutlineProps = (
  variant: keyof typeof STROKE.width = "standard",
  color: string = STROKE.color,
) => ({
  stroke: color,
  strokeWidth: STROKE.width[variant],
  strokeLinecap: STROKE.lineCap,
  strokeLinejoin: STROKE.lineJoin,
});

/**
 * Standar tipografi bulat dan bersih yang mudah dibaca balita dan orang tua.
 */
export const TYPOGRAPHY = {
  fontFamily:
    "'Nunito', 'Quicksand', 'Segoe UI Rounded', ui-rounded, system-ui, sans-serif",
  weights: {
    regular: 500,
    semibold: 600,
    bold: 700,
  },
  sizes: {
    title: 64,
    subtitle: 36,
    label: 24,
    caption: 18,
  },
} as const;
