import videosData from "./videos.json";

export interface VideoAsset {
  id: string;
  file: string;
}

export const VIDEOS: readonly VideoAsset[] = videosData as VideoAsset[];
