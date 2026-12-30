/** Herramientas de tiempo que comparten las escenas dirigidas por el scroll. */
export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (t: number) => t * t * (3 - 2 * t);
export const ramp = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
export const ease = (p: number, from: number, to: number) => smooth(ramp(p, from, to));

/** Valor entre fotogramas clave: [avance, valor]. */
export function track(p: number, ...keys: readonly (readonly [number, number])[]) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let index = 1; index < keys.length; index++) {
    const [end, value] = keys[index];
    const [start, before] = keys[index - 1];
    if (p <= end) return mix(before, value, ease(p, start, end));
  }
  return keys[keys.length - 1][1];
}
