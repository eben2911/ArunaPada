import React from "react";
import {
  CalculateMetadataFunction,
  Composition,
  Folder,
  Still,
  staticFile,
} from "remotion";
import {
  ArunaPadaBumper3s,
  BUMPER_3S_DURATION_FRAMES,
  BrandProfileAvatar,
  BrandWatermark,
  BrandYouTubeBanner,
  EpisodeWithOpening,
  THUMBNAIL_HEIGHT,
  THUMBNAIL_WIDTH,
  ThumbnailEpisode1,
  ThumbnailEpisode2,
  ThumbnailEpisode3,
  ThumbnailEpisode4,
  ThumbnailEpisode5,
  ThumbnailS2E1,
  ThumbnailS2E2,
  ThumbnailS2E3,
  ThumbnailS2E4,
  ThumbnailS2E5,
  type EpisodeOpeningOptions,
} from "./branding";
import { hasStaticAudioFile } from "./components/animations/SafeAudio";
import {
  S2_DEFAULT_MANIFESTS,
  S2_VISUAL_CONFIGS,
  buildSeason2Timeline,
  type S2AudioManifest,
  type S2EpisodeId,
} from "./data/season2";
import type { AudioManifest } from "./design/audioConfig";
import { BRAND_TYPOGRAPHY, YOUTUBE_BRAND_SPECS } from "./design/brandTheme";
import { VIDEO_CONFIG } from "./design/palette";
import {
  S3E1NamaKendaraan,
  S3E2LampuLaluLintas,
  S3E3PekerjaanSeragam,
  S3E4TempatUmum,
  S3E5MengenalAlam,
  S3_DEFAULT_MANIFESTS,
  S3_VISUAL_CONFIGS,
  ThumbnailS3E1,
  ThumbnailS3E2,
  ThumbnailS3E3,
  ThumbnailS3E4,
  ThumbnailS3E5,
  buildSeason3Timeline,
  type Season3EpisodeProps,
} from "./season3";
import type { S3AudioManifest, S3EpisodeId } from "./data/season3";
import {
  S2E1AnggotaTubuh,
  S2E2AyoBergerak,
  S2E3Pancaindra,
  S2E4PermainanCermin,
  S2E5WarnaBentukNyata,
  type Season2EpisodeProps,
} from "./season2/episodes";
import { Episode1, type Episode1Props } from "./episodes/ep1/Episode1";
import { EP1_AUDIO, buildEp1Timeline } from "./episodes/ep1/ep1-timeline";
import { Episode2, type Episode2Props } from "./episodes/ep2/Episode2";
import { EP2_AUDIO, buildEp2Timeline } from "./episodes/ep2/ep2-timeline";
import { Episode3, type Episode3Props } from "./episodes/ep3/Episode3";
import { EP3_AUDIO, buildEp3Timeline } from "./episodes/ep3/ep3-timeline";
import { Episode4, type Episode4Props } from "./episodes/ep4/Episode4";
import { EP4_AUDIO, buildEp4Timeline } from "./episodes/ep4/ep4-timeline";
import { Episode5, type Episode5Props } from "./episodes/ep5/Episode5";
import { EP5_AUDIO, buildEp5Timeline } from "./episodes/ep5/ep5-timeline";
import { DesignSystemPreview } from "./previews/DesignSystemPreview";
import { PreviewAssets } from "./previews/PreviewAssets";
import { PreviewCharacters } from "./previews/PreviewCharacters";

const EPISODE_OPENING_TITLES = {
  ep1: "Episode 1 • Kotak Kejutan Suara Hewan",
  ep2: "Episode 2 • Di Mana Bola Warna Bobo?",
  ep3: "Episode 3 • Ayo Bereskan Mainan!",
  ep4: "Episode 4 • Perut Bobo Lapar!",
  ep5: "Episode 5 • Kenapa Bobo Sedih?",
} as const;

type Episode1CompositionProps = Episode1Props & EpisodeOpeningOptions;
type Episode2CompositionProps = Episode2Props & EpisodeOpeningOptions;
type Episode3CompositionProps = Episode3Props & EpisodeOpeningOptions;
type Episode4CompositionProps = Episode4Props & EpisodeOpeningOptions;
type Episode5CompositionProps = Episode5Props & EpisodeOpeningOptions;

const Episode1Composition: React.FC<Episode1CompositionProps> = ({
  includeOpeningBumper = true,
  openingSubtitle = EPISODE_OPENING_TITLES.ep1,
  openingMode = "intro",
  showCornerLogo = true,
  ...episodeProps
}) => (
  <EpisodeWithOpening
    includeOpeningBumper={includeOpeningBumper}
    openingSubtitle={openingSubtitle}
    openingMode={openingMode}
    showCornerLogo={showCornerLogo}
    enableMissingAudioFallback={episodeProps.enableMissingAudioFallback}
  >
    <Episode1 {...episodeProps} />
  </EpisodeWithOpening>
);

const Episode2Composition: React.FC<Episode2CompositionProps> = ({
  includeOpeningBumper = true,
  openingSubtitle = EPISODE_OPENING_TITLES.ep2,
  openingMode = "intro",
  showCornerLogo = true,
  ...episodeProps
}) => (
  <EpisodeWithOpening
    includeOpeningBumper={includeOpeningBumper}
    openingSubtitle={openingSubtitle}
    openingMode={openingMode}
    showCornerLogo={showCornerLogo}
    enableMissingAudioFallback={episodeProps.enableMissingAudioFallback}
  >
    <Episode2 {...episodeProps} />
  </EpisodeWithOpening>
);

const Episode3Composition: React.FC<Episode3CompositionProps> = ({
  includeOpeningBumper = true,
  openingSubtitle = EPISODE_OPENING_TITLES.ep3,
  openingMode = "intro",
  showCornerLogo = true,
  ...episodeProps
}) => (
  <EpisodeWithOpening
    includeOpeningBumper={includeOpeningBumper}
    openingSubtitle={openingSubtitle}
    openingMode={openingMode}
    showCornerLogo={showCornerLogo}
    enableMissingAudioFallback={episodeProps.enableMissingAudioFallback}
  >
    <Episode3 {...episodeProps} />
  </EpisodeWithOpening>
);

const Episode4Composition: React.FC<Episode4CompositionProps> = ({
  includeOpeningBumper = true,
  openingSubtitle = EPISODE_OPENING_TITLES.ep4,
  openingMode = "intro",
  showCornerLogo = true,
  ...episodeProps
}) => (
  <EpisodeWithOpening
    includeOpeningBumper={includeOpeningBumper}
    openingSubtitle={openingSubtitle}
    openingMode={openingMode}
    showCornerLogo={showCornerLogo}
    enableMissingAudioFallback={episodeProps.enableMissingAudioFallback}
  >
    <Episode4 {...episodeProps} />
  </EpisodeWithOpening>
);

const Episode5Composition: React.FC<Episode5CompositionProps> = ({
  includeOpeningBumper = true,
  openingSubtitle = EPISODE_OPENING_TITLES.ep5,
  openingMode = "intro",
  showCornerLogo = true,
  ...episodeProps
}) => (
  <EpisodeWithOpening
    includeOpeningBumper={includeOpeningBumper}
    openingSubtitle={openingSubtitle}
    openingMode={openingMode}
    showCornerLogo={showCornerLogo}
    enableMissingAudioFallback={episodeProps.enableMissingAudioFallback}
  >
    <Episode5 {...episodeProps} />
  </EpisodeWithOpening>
);

const EP1_DEFAULT_DURATION =
  buildEp1Timeline(null, VIDEO_CONFIG.fps).totalDurationInFrames +
  BUMPER_3S_DURATION_FRAMES;

const EP2_DEFAULT_DURATION =
  buildEp2Timeline(null, VIDEO_CONFIG.fps).totalDurationInFrames +
  BUMPER_3S_DURATION_FRAMES;

const EP3_DEFAULT_DURATION =
  buildEp3Timeline(null, VIDEO_CONFIG.fps).totalDurationInFrames +
  BUMPER_3S_DURATION_FRAMES;

const EP4_DEFAULT_DURATION =
  buildEp4Timeline(null, VIDEO_CONFIG.fps).totalDurationInFrames +
  BUMPER_3S_DURATION_FRAMES;

const EP5_DEFAULT_DURATION =
  buildEp5Timeline(null, VIDEO_CONFIG.fps).totalDurationInFrames +
  BUMPER_3S_DURATION_FRAMES;

async function loadOptionalManifest(
  manifestPublicPath: string,
  existing?: AudioManifest | null,
): Promise<AudioManifest | null> {
  if (existing) {
    return existing;
  }
  if (!hasStaticAudioFile(manifestPublicPath)) {
    return null;
  }
  try {
    const response = await fetch(staticFile(manifestPublicPath));
    if (response.ok) {
      return (await response.json()) as AudioManifest;
    }
  } catch {
    return null;
  }
  return null;
}

const getOpeningFrames = (props: EpisodeOpeningOptions): number =>
  props.includeOpeningBumper !== false ? BUMPER_3S_DURATION_FRAMES : 0;

const calculateEpisode1Metadata: CalculateMetadataFunction<
  Episode1CompositionProps
> = async ({ props }) => {
  const manifest = await loadOptionalManifest(
    EP1_AUDIO.manifestPublicPath,
    props.manifest,
  );
  const timeline = buildEp1Timeline(manifest, VIDEO_CONFIG.fps);

  return {
    durationInFrames: timeline.totalDurationInFrames + getOpeningFrames(props),
    props: {
      ...props,
      manifest,
    },
  };
};

const calculateEpisode2Metadata: CalculateMetadataFunction<
  Episode2CompositionProps
> = async ({ props }) => {
  const manifest = await loadOptionalManifest(
    EP2_AUDIO.manifestPublicPath,
    props.manifest,
  );
  const timeline = buildEp2Timeline(manifest, VIDEO_CONFIG.fps);

  return {
    durationInFrames: timeline.totalDurationInFrames + getOpeningFrames(props),
    props: {
      ...props,
      manifest,
    },
  };
};

const calculateEpisode3Metadata: CalculateMetadataFunction<
  Episode3CompositionProps
> = async ({ props }) => {
  const manifest = await loadOptionalManifest(
    EP3_AUDIO.manifestPublicPath,
    props.manifest,
  );
  const timeline = buildEp3Timeline(manifest, VIDEO_CONFIG.fps);

  return {
    durationInFrames: timeline.totalDurationInFrames + getOpeningFrames(props),
    props: {
      ...props,
      manifest,
    },
  };
};

const calculateEpisode4Metadata: CalculateMetadataFunction<
  Episode4CompositionProps
> = async ({ props }) => {
  const manifest = await loadOptionalManifest(
    EP4_AUDIO.manifestPublicPath,
    props.manifest,
  );
  const timeline = buildEp4Timeline(manifest, VIDEO_CONFIG.fps);

  return {
    durationInFrames: timeline.totalDurationInFrames + getOpeningFrames(props),
    props: {
      ...props,
      manifest,
    },
  };
};

const calculateEpisode5Metadata: CalculateMetadataFunction<
  Episode5CompositionProps
> = async ({ props }) => {
  const manifest = await loadOptionalManifest(
    EP5_AUDIO.manifestPublicPath,
    props.manifest,
  );
  const timeline = buildEp5Timeline(manifest, VIDEO_CONFIG.fps);

  return {
    durationInFrames: timeline.totalDurationInFrames + getOpeningFrames(props),
    props: {
      ...props,
      manifest,
    },
  };
};

async function loadOptionalS2Manifest(
  episodeId: S2EpisodeId,
  existing?: S2AudioManifest | null,
): Promise<S2AudioManifest> {
  if (existing) {
    return existing;
  }
  const publicPath = S2_VISUAL_CONFIGS[episodeId].manifestPublicPath;
  if (hasStaticAudioFile(publicPath)) {
    try {
      const response = await fetch(staticFile(publicPath));
      if (response.ok) {
        return (await response.json()) as S2AudioManifest;
      }
    } catch {
      return S2_DEFAULT_MANIFESTS[episodeId];
    }
  }
  return S2_DEFAULT_MANIFESTS[episodeId];
}

type Season2CompositionProps = Season2EpisodeProps & EpisodeOpeningOptions;

const createSeason2Composition = (
  episodeId: S2EpisodeId,
  Inner: React.FC<Season2EpisodeProps>,
): React.FC<Season2CompositionProps> => {
  const defaultOpeningSubtitle = S2_VISUAL_CONFIGS[episodeId].openingSubtitle;
  const WrappedSeason2Episode: React.FC<Season2CompositionProps> = ({
    includeOpeningBumper = true,
    openingSubtitle = defaultOpeningSubtitle,
    openingMode = "intro",
    showCornerLogo = true,
    ...episodeProps
  }) => (
    <EpisodeWithOpening
      includeOpeningBumper={includeOpeningBumper}
      openingSubtitle={openingSubtitle}
      openingMode={openingMode}
      showCornerLogo={showCornerLogo}
      enableMissingAudioFallback={episodeProps.enableMissingAudioFallback}
    >
      <Inner {...episodeProps} showCornerLogo={false} />
    </EpisodeWithOpening>
  );
  return WrappedSeason2Episode;
};

const S2E1Composition = createSeason2Composition(
  "S2E1-AnggotaTubuh",
  S2E1AnggotaTubuh,
);
const S2E2Composition = createSeason2Composition(
  "S2E2-AyoBergerak",
  S2E2AyoBergerak,
);
const S2E3Composition = createSeason2Composition(
  "S2E3-Pancaindra",
  S2E3Pancaindra,
);
const S2E4Composition = createSeason2Composition(
  "S2E4-PermainanCermin",
  S2E4PermainanCermin,
);
const S2E5Composition = createSeason2Composition(
  "S2E5-WarnaBentukNyata",
  S2E5WarnaBentukNyata,
);

const createCalculateS2Metadata = (
  episodeId: S2EpisodeId,
): CalculateMetadataFunction<Season2CompositionProps> => {
  return async ({ props }) => {
    const manifest = await loadOptionalS2Manifest(episodeId, props.manifest);
    const timeline = buildSeason2Timeline(manifest, VIDEO_CONFIG.fps);
    return {
      durationInFrames:
        timeline.totalDurationInFrames + getOpeningFrames(props),
      props: {
        ...props,
        manifest,
      },
    };
  };
};

const calculateS2E1Metadata = createCalculateS2Metadata("S2E1-AnggotaTubuh");
const calculateS2E2Metadata = createCalculateS2Metadata("S2E2-AyoBergerak");
const calculateS2E3Metadata = createCalculateS2Metadata("S2E3-Pancaindra");
const calculateS2E4Metadata = createCalculateS2Metadata("S2E4-PermainanCermin");
const calculateS2E5Metadata = createCalculateS2Metadata("S2E5-WarnaBentukNyata");

const S2_DEFAULT_DURATIONS: Record<S2EpisodeId, number> = {
  "S2E1-AnggotaTubuh":
    buildSeason2Timeline(
      S2_DEFAULT_MANIFESTS["S2E1-AnggotaTubuh"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
  "S2E2-AyoBergerak":
    buildSeason2Timeline(
      S2_DEFAULT_MANIFESTS["S2E2-AyoBergerak"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
  "S2E3-Pancaindra":
    buildSeason2Timeline(
      S2_DEFAULT_MANIFESTS["S2E3-Pancaindra"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
  "S2E4-PermainanCermin":
    buildSeason2Timeline(
      S2_DEFAULT_MANIFESTS["S2E4-PermainanCermin"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
  "S2E5-WarnaBentukNyata":
    buildSeason2Timeline(
      S2_DEFAULT_MANIFESTS["S2E5-WarnaBentukNyata"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
};

type Season3CompositionProps = Season3EpisodeProps & EpisodeOpeningOptions;

const createSeason3Composition = (
  episodeId: S3EpisodeId,
  Inner: React.FC<Season3EpisodeProps>,
): React.FC<Season3CompositionProps> => {
  const defaultOpeningSubtitle = S3_VISUAL_CONFIGS[episodeId].openingSubtitle;
  const WrappedSeason3Episode: React.FC<Season3CompositionProps> = ({
    includeOpeningBumper = true,
    openingSubtitle = defaultOpeningSubtitle,
    openingMode = "intro",
    showCornerLogo = true,
    ...episodeProps
  }) => (
    <EpisodeWithOpening
      includeOpeningBumper={includeOpeningBumper}
      openingSubtitle={openingSubtitle}
      openingMode={openingMode}
      showCornerLogo={showCornerLogo}
      enableMissingAudioFallback={episodeProps.enableMissingAudioFallback}
    >
      <Inner {...episodeProps} showCornerLogo={false} />
    </EpisodeWithOpening>
  );
  return WrappedSeason3Episode;
};

const S3E1Composition = createSeason3Composition(
  "S3E1-NamaKendaraan",
  S3E1NamaKendaraan,
);
const S3E2Composition = createSeason3Composition(
  "S3E2-LampuLaluLintas",
  S3E2LampuLaluLintas,
);
const S3E3Composition = createSeason3Composition(
  "S3E3-PekerjaanSeragam",
  S3E3PekerjaanSeragam,
);
const S3E4Composition = createSeason3Composition(
  "S3E4-TempatUmum",
  S3E4TempatUmum,
);
const S3E5Composition = createSeason3Composition(
  "S3E5-MengenalAlam",
  S3E5MengenalAlam,
);

async function loadOptionalS3Manifest(
  episodeId: S3EpisodeId,
  existing?: S3AudioManifest | null,
): Promise<S3AudioManifest> {
  if (existing) {
    return existing;
  }
  const publicPath = S3_VISUAL_CONFIGS[episodeId].manifestPublicPath;
  if (hasStaticAudioFile(publicPath)) {
    try {
      const response = await fetch(staticFile(publicPath));
      if (response.ok) {
        return (await response.json()) as S3AudioManifest;
      }
    } catch {
      return S3_DEFAULT_MANIFESTS[episodeId];
    }
  }
  return S3_DEFAULT_MANIFESTS[episodeId];
}

async function probeMasterMp3DurationSec(
  publicPath: string,
): Promise<number | null> {
  if (typeof Audio === "undefined" || !hasStaticAudioFile(publicPath)) {
    return null;
  }
  return new Promise<number | null>((resolve) => {
    const audio = new Audio(staticFile(publicPath));
    audio.preload = "metadata";
    const timer = setTimeout(() => {
      audio.src = "";
      resolve(null);
    }, 4000);
    audio.addEventListener(
      "loadedmetadata",
      () => {
        clearTimeout(timer);
        const dur =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : null;
        audio.src = "";
        resolve(dur);
      },
      { once: true },
    );
    audio.addEventListener(
      "error",
      () => {
        clearTimeout(timer);
        audio.src = "";
        resolve(null);
      },
      { once: true },
    );
  });
}

const createCalculateS3Metadata = (
  episodeId: S3EpisodeId,
): CalculateMetadataFunction<Season3CompositionProps> => {
  return async ({ props }) => {
    const manifest = await loadOptionalS3Manifest(episodeId, props.manifest);
    const timeline = buildSeason3Timeline(manifest, VIDEO_CONFIG.fps);
    const probedSec = await probeMasterMp3DurationSec(
      manifest.mixedTrackPublicPath,
    );
    const probedFrames =
      probedSec !== null ? Math.ceil(probedSec * VIDEO_CONFIG.fps) : 0;
    const episodeFrames = Math.max(
      timeline.totalDurationInFrames,
      probedFrames,
    );
    return {
      durationInFrames: episodeFrames + getOpeningFrames(props),
      props: {
        ...props,
        manifest,
      },
    };
  };
};

const calculateS3E1Metadata = createCalculateS3Metadata("S3E1-NamaKendaraan");
const calculateS3E2Metadata = createCalculateS3Metadata("S3E2-LampuLaluLintas");
const calculateS3E3Metadata = createCalculateS3Metadata("S3E3-PekerjaanSeragam");
const calculateS3E4Metadata = createCalculateS3Metadata("S3E4-TempatUmum");
const calculateS3E5Metadata = createCalculateS3Metadata("S3E5-MengenalAlam");

const S3_DEFAULT_DURATIONS: Record<S3EpisodeId, number> = {
  "S3E1-NamaKendaraan":
    buildSeason3Timeline(
      S3_DEFAULT_MANIFESTS["S3E1-NamaKendaraan"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
  "S3E2-LampuLaluLintas":
    buildSeason3Timeline(
      S3_DEFAULT_MANIFESTS["S3E2-LampuLaluLintas"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
  "S3E3-PekerjaanSeragam":
    buildSeason3Timeline(
      S3_DEFAULT_MANIFESTS["S3E3-PekerjaanSeragam"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
  "S3E4-TempatUmum":
    buildSeason3Timeline(
      S3_DEFAULT_MANIFESTS["S3E4-TempatUmum"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
  "S3E5-MengenalAlam":
    buildSeason3Timeline(
      S3_DEFAULT_MANIFESTS["S3E5-MengenalAlam"],
      VIDEO_CONFIG.fps,
    ).totalDurationInFrames + BUMPER_3S_DURATION_FRAMES,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Season3">
        <Composition
          id="S3E1-NamaKendaraan"
          component={S3E1Composition}
          durationInFrames={S3_DEFAULT_DURATIONS["S3E1-NamaKendaraan"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S3_VISUAL_CONFIGS["S3E1-NamaKendaraan"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS3E1Metadata}
        />
        <Composition
          id="S3E2-LampuLaluLintas"
          component={S3E2Composition}
          durationInFrames={S3_DEFAULT_DURATIONS["S3E2-LampuLaluLintas"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S3_VISUAL_CONFIGS["S3E2-LampuLaluLintas"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS3E2Metadata}
        />
        <Composition
          id="S3E3-PekerjaanSeragam"
          component={S3E3Composition}
          durationInFrames={S3_DEFAULT_DURATIONS["S3E3-PekerjaanSeragam"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S3_VISUAL_CONFIGS["S3E3-PekerjaanSeragam"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS3E3Metadata}
        />
        <Composition
          id="S3E4-TempatUmum"
          component={S3E4Composition}
          durationInFrames={S3_DEFAULT_DURATIONS["S3E4-TempatUmum"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S3_VISUAL_CONFIGS["S3E4-TempatUmum"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS3E4Metadata}
        />
        <Composition
          id="S3E5-MengenalAlam"
          component={S3E5Composition}
          durationInFrames={S3_DEFAULT_DURATIONS["S3E5-MengenalAlam"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S3_VISUAL_CONFIGS["S3E5-MengenalAlam"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS3E5Metadata}
        />
      </Folder>

      <Folder name="Season2">
        <Composition
          id="S2E1-AnggotaTubuh"
          component={S2E1Composition}
          durationInFrames={S2_DEFAULT_DURATIONS["S2E1-AnggotaTubuh"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S2_VISUAL_CONFIGS["S2E1-AnggotaTubuh"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS2E1Metadata}
        />
        <Composition
          id="S2E2-AyoBergerak"
          component={S2E2Composition}
          durationInFrames={S2_DEFAULT_DURATIONS["S2E2-AyoBergerak"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S2_VISUAL_CONFIGS["S2E2-AyoBergerak"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS2E2Metadata}
        />
        <Composition
          id="S2E3-Pancaindra"
          component={S2E3Composition}
          durationInFrames={S2_DEFAULT_DURATIONS["S2E3-Pancaindra"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S2_VISUAL_CONFIGS["S2E3-Pancaindra"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS2E3Metadata}
        />
        <Composition
          id="S2E4-PermainanCermin"
          component={S2E4Composition}
          durationInFrames={S2_DEFAULT_DURATIONS["S2E4-PermainanCermin"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S2_VISUAL_CONFIGS["S2E4-PermainanCermin"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS2E4Metadata}
        />
        <Composition
          id="S2E5-WarnaBentukNyata"
          component={S2E5Composition}
          durationInFrames={S2_DEFAULT_DURATIONS["S2E5-WarnaBentukNyata"]}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            showSubtitles: true,
            showCornerLogo: true,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle:
              S2_VISUAL_CONFIGS["S2E5-WarnaBentukNyata"].openingSubtitle,
            openingMode: "intro",
          }}
          calculateMetadata={calculateS2E5Metadata}
        />
      </Folder>

      <Folder name="Episodes">
        <Composition
          id="Episode5"
          component={Episode5Composition}
          durationInFrames={EP5_DEFAULT_DURATION}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle: EPISODE_OPENING_TITLES.ep5,
            openingMode: "intro",
            showCornerLogo: true,
          }}
          calculateMetadata={calculateEpisode5Metadata}
        />
        <Composition
          id="Episode4"
          component={Episode4Composition}
          durationInFrames={EP4_DEFAULT_DURATION}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle: EPISODE_OPENING_TITLES.ep4,
            openingMode: "intro",
            showCornerLogo: true,
          }}
          calculateMetadata={calculateEpisode4Metadata}
        />
        <Composition
          id="Episode3"
          component={Episode3Composition}
          durationInFrames={EP3_DEFAULT_DURATION}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle: EPISODE_OPENING_TITLES.ep3,
            openingMode: "intro",
            showCornerLogo: true,
          }}
          calculateMetadata={calculateEpisode3Metadata}
        />
        <Composition
          id="Episode2"
          component={Episode2Composition}
          durationInFrames={EP2_DEFAULT_DURATION}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle: EPISODE_OPENING_TITLES.ep2,
            openingMode: "intro",
            showCornerLogo: true,
          }}
          calculateMetadata={calculateEpisode2Metadata}
        />
        <Composition
          id="Episode1"
          component={Episode1Composition}
          durationInFrames={EP1_DEFAULT_DURATION}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            manifest: null,
            enableMissingAudioFallback: true,
            includeOpeningBumper: true,
            openingSubtitle: EPISODE_OPENING_TITLES.ep1,
            openingMode: "intro",
            showCornerLogo: true,
          }}
          calculateMetadata={calculateEpisode1Metadata}
        />
      </Folder>

      <Folder name="Branding">
        <Composition
          id="ArunaPadaBumper3s"
          component={ArunaPadaBumper3s}
          durationInFrames={BUMPER_3S_DURATION_FRAMES}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            subtitle: BRAND_TYPOGRAPHY.tagline,
            mode: "intro",
            withAudio: true,
            enableMissingAudioFallback: true,
          }}
        />
        <Still
          id="BrandProfileAvatar"
          component={BrandProfileAvatar}
          width={YOUTUBE_BRAND_SPECS.avatar.width}
          height={YOUTUBE_BRAND_SPECS.avatar.height}
          defaultProps={{
            showCropGuide: false,
          }}
        />
        <Still
          id="BrandYouTubeBanner"
          component={BrandYouTubeBanner}
          width={YOUTUBE_BRAND_SPECS.banner.width}
          height={YOUTUBE_BRAND_SPECS.banner.height}
          defaultProps={{
            showSafeAreaGuide: false,
          }}
        />
        <Still
          id="BrandWatermark"
          component={BrandWatermark}
          width={YOUTUBE_BRAND_SPECS.watermark.width}
          height={YOUTUBE_BRAND_SPECS.watermark.height}
        />
      </Folder>

      <Folder name="Thumbnails">
        <Still
          id="ThumbnailS3E1"
          component={ThumbnailS3E1}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS3E2"
          component={ThumbnailS3E2}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS3E3"
          component={ThumbnailS3E3}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS3E4"
          component={ThumbnailS3E4}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS3E5"
          component={ThumbnailS3E5}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS2E1"
          component={ThumbnailS2E1}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS2E2"
          component={ThumbnailS2E2}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS2E3"
          component={ThumbnailS2E3}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS2E4"
          component={ThumbnailS2E4}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailS2E5"
          component={ThumbnailS2E5}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailEpisode1"
          component={ThumbnailEpisode1}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailEpisode2"
          component={ThumbnailEpisode2}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailEpisode3"
          component={ThumbnailEpisode3}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailEpisode4"
          component={ThumbnailEpisode4}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
        <Still
          id="ThumbnailEpisode5"
          component={ThumbnailEpisode5}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
        />
      </Folder>

      <Folder name="Previews">
        <Composition
          id="PreviewAssets"
          component={PreviewAssets}
          durationInFrames={90}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="PreviewCharacters"
          component={PreviewCharacters}
          durationInFrames={VIDEO_CONFIG.fps}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="DesignSystemPreview"
          component={DesignSystemPreview}
          durationInFrames={VIDEO_CONFIG.fps}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
      </Folder>
    </>
  );
};
