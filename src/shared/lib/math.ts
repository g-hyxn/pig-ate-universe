export const TAU = Math.PI * 2;
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(a: readonly T[]): T => a[(Math.random() * a.length) | 0];
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
