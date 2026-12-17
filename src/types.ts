export type Track = {
  id: string; title: string; artist: string; album?: string; uri: string;
  filename: string; duration: number; size: number; addedAt: number; artwork?: string;
};
export type RepeatMode = 'off' | 'all' | 'one';
