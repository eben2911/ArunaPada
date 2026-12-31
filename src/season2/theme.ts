import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { BRAND_PALETTE, BRAND_TYPOGRAPHY } from "../design/brandTheme";
import { PALETTE } from "../design/palette";

/**
 * Muat font Nunito (500, 600, 700) lewat `@remotion/google-fonts/Nunito`
 * bersanding dengan Fredoka di `brandTheme.ts` agar tipografi Season 2
 * 100% identik saat dirender di Linux Google Colab.
 */
const nunitoFont = loadNunito("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

export const S2_TYPOGRAPHY = {
  headingFont: BRAND_TYPOGRAPHY.fontFamily,
  bodyFont: `${nunitoFont.fontFamily}, ${BRAND_TYPOGRAPHY.fontFamily}, ui-rounded, sans-serif`,
  weights: {
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const S2_PALETTE = {
  ...BRAND_PALETTE,
  softYellow: PALETTE.accents.butterYellow,
  softBlue: PALETTE.accents.powderBlue,
  softCoral: PALETTE.accents.coralRose,
  softMint: PALETTE.accents.mintGreen,
  softLavender: PALETTE.accents.lavenderMist,
  softBlush: PALETTE.accents.blushPink,
  warmSand: PALETTE.neutral.warmSand,
  cloudWhite: PALETTE.neutral.cloudWhite,
} as const;

/**
 * Standar gerak melandai (low-stimulation) untuk seluruh Season 2.
 */
export const S2_SPRING_CONFIG = {
  gentle: { damping: 24, stiffness: 90, mass: 1.0 },
  calmBounce: { damping: 20, stiffness: 110, mass: 0.95 },
  slowReveal: { damping: 26, stiffness: 75, mass: 1.1 },
} as const;
