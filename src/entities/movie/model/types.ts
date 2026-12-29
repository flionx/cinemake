export interface Movie {
  id: number;
  title: string;
  actors: string[];
  director: string;
  duration: number; //minutes
  year: number;
  genre: string;
  trailer: TrailerParams;
  likes: number;
  reviews: Review[];
}

export interface Review {
  id: number;
  author: string;
  text: string;
}

export interface TrailerParams {
  seed: string;
  durationMs: number;
  clips: TrailerClip[];
  texts: TrailerText[];
  audio: TrailerAudio;
}

export interface TrailerClip {
  videoId: string;
  file: string;
  sourceStart: number;
  duration: number;
  zoomFrom: number;
  zoomTo: number;
  panFromX: number;
  panFromY: number;
  panToX: number;
  panToY: number;
  filter: string;
  transitionIn: "cut" | "fade";
  transitionMs: number;
}

export interface TrailerText {
  text: string;
  startMs: number;
  durationMs: number;
  animation:
    "fade" | "slideUp" | "zoomIn" | "scalePulse" | "typewriter" | "slideLeft" | "slideRight";
  position: "center" | "bottom";
  fontSizePx: number;
  fontWeight: number;
  color: string;
}

export interface TrailerAudio {
  bpm: number;
  rootMidi: number;
  scale: "minor" | "major";
  hasRiser: boolean;
  hasImpact: boolean;
}
