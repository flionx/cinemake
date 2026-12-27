export interface Movie {
  id: number;
  title: string;
  actors: string[];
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
}
