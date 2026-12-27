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
}
