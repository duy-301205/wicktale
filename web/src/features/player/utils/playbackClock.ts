type SeekListener = (time: number) => void;

let currentTimeSeconds = 0;
const seekListeners = new Set<SeekListener>();

export function getPlaybackTime(): number {
  return currentTimeSeconds;
}

export function setPlaybackTime(seconds: number): void {
  currentTimeSeconds = Math.max(0, seconds);
}

export function seekPlaybackTime(seconds: number): void {
  currentTimeSeconds = Math.max(0, seconds);
  for (const listener of seekListeners) {
    listener(currentTimeSeconds);
  }
}

export function subscribePlaybackSeek(listener: SeekListener): () => void {
  seekListeners.add(listener);
  return () => {
    seekListeners.delete(listener);
  };
}
