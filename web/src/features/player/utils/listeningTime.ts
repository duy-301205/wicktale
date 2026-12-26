export interface PlaybackSample {
  readonly position: number;
  readonly time: number;
}

export function heardMilliseconds(
  previous: PlaybackSample,
  current: PlaybackSample,
  rate: number,
): number {
  const elapsed = current.time - previous.time;
  const played = ((current.position - previous.position) * 1000) / rate;
  // Drop discontinuities instead of mistaking a jump for continuous playback.
  return elapsed > 0 && played > 0 && played <= elapsed + 300
    ? Math.min(elapsed, played)
    : 0;
}
