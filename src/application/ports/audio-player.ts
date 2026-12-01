export interface PlayRequest {
  text: string;
  audioUrl: string | null;
}

export interface AudioPlayer {
  play(request: PlayRequest): Promise<void>;
}
