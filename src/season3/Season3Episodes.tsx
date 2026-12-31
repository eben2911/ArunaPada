import React from "react";
import {
  Season3EpisodePlayer,
  type Season3EpisodeProps,
} from "./Season3EpisodePlayer";

export const S3E1NamaKendaraan: React.FC<Season3EpisodeProps> = (props) => (
  <Season3EpisodePlayer episodeId="S3E1-NamaKendaraan" {...props} />
);

export const S3E2LampuLaluLintas: React.FC<Season3EpisodeProps> = (props) => (
  <Season3EpisodePlayer episodeId="S3E2-LampuLaluLintas" {...props} />
);

export const S3E3PekerjaanSeragam: React.FC<Season3EpisodeProps> = (props) => (
  <Season3EpisodePlayer episodeId="S3E3-PekerjaanSeragam" {...props} />
);

export const S3E4TempatUmum: React.FC<Season3EpisodeProps> = (props) => (
  <Season3EpisodePlayer episodeId="S3E4-TempatUmum" {...props} />
);

export const S3E5MengenalAlam: React.FC<Season3EpisodeProps> = (props) => (
  <Season3EpisodePlayer episodeId="S3E5-MengenalAlam" {...props} />
);
