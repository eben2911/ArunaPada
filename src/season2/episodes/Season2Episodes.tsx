import React from "react";
import {
  Season2EpisodePlayer,
  type Season2EpisodeProps,
} from "./Season2EpisodePlayer";

export const S2E1AnggotaTubuh: React.FC<Season2EpisodeProps> = (props) => (
  <Season2EpisodePlayer episodeId="S2E1-AnggotaTubuh" {...props} />
);

export const S2E2AyoBergerak: React.FC<Season2EpisodeProps> = (props) => (
  <Season2EpisodePlayer episodeId="S2E2-AyoBergerak" {...props} />
);

export const S2E3Pancaindra: React.FC<Season2EpisodeProps> = (props) => (
  <Season2EpisodePlayer episodeId="S2E3-Pancaindra" {...props} />
);

export const S2E4PermainanCermin: React.FC<Season2EpisodeProps> = (props) => (
  <Season2EpisodePlayer episodeId="S2E4-PermainanCermin" {...props} />
);

export const S2E5WarnaBentukNyata: React.FC<Season2EpisodeProps> = (props) => (
  <Season2EpisodePlayer episodeId="S2E5-WarnaBentukNyata" {...props} />
);
