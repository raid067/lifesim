export type RngState = [number, number, number, number];

function rotl(x: number, k: number): number {
  return ((x << k) | (x >>> (32 - k))) >>> 0;
}

export function hashSeedToState(seed: string): RngState {
  let h1 = 0x9e3779b9;
  let h2 = 0x85ebca6b;
  let h3 = 0xc2b2ae35;
  let h4 = 0x27d4eb2f;

  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x85ebca6b) >>> 0;
    h2 = Math.imul(h2 ^ (ch + i), 0xc2b2ae35) >>> 0;
    h3 = Math.imul(h3 ^ (ch * 31), 0x27d4eb2f) >>> 0;
    h4 = Math.imul(h4 ^ (ch + 0x9e3779b9), 0x165667b1) >>> 0;
  }

  // Ensure non-zero state
  return [h1 || 1, h2 || 2, h3 || 3, h4 || 4];
}

export function nextRandom(state: RngState): number {
  const result = Math.imul(rotl(Math.imul(state[1], 5) >>> 0, 7), 9) >>> 0;
  const t = (state[1] << 9) >>> 0;

  state[2] = (state[2] ^ state[0]) >>> 0;
  state[3] = (state[3] ^ state[1]) >>> 0;
  state[1] = (state[1] ^ state[2]) >>> 0;
  state[0] = (state[0] ^ state[3]) >>> 0;

  state[2] = (state[2] ^ t) >>> 0;
  state[3] = rotl(state[3], 11);

  return result / 4294967296;
}

export function randomInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pickRandom<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

export function generateRandomSeed(): string {
  const words = ['ATLAS', 'CHRONO', 'NOVA', 'ZENITH', 'ORBIT', 'PULSE', 'VANGUARD', 'SOLSTICE'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(1000 + Math.random() * 8999);
  return `${word}-${num}`;
}
