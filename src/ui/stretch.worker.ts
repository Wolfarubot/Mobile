/// <reference lib="webworker" />
import { timeStretch } from './stretch';

/** Stretches sound effects off the main thread (see sound.ts): the clips are readied while the game starts up. */
self.onmessage = (e: MessageEvent<{ id: number; channels: Float32Array[]; factor: number; sampleRate: number }>) => {
  const { id, channels, factor, sampleRate } = e.data;
  const out = timeStretch(channels, factor, sampleRate);
  self.postMessage({ id, channels: out }, out.map((c) => c.buffer) as ArrayBuffer[]);
};
