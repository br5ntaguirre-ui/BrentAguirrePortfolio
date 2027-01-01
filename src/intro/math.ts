export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** 0 before a, 1 after b, smooth in between */
export const rise = (a: number, b: number, t: number) => {
  const k = clamp((t - a) / (b - a))
  return k * k * (3 - 2 * k)
}
/** the same, gentler at both ends */
export const glide = (a: number, b: number, t: number) => {
  const k = clamp((t - a) / (b - a))
  return k * k * k * (k * (6 * k - 15) + 10)
}
/** quick at first, then settles */
export const rush = (a: number, b: number, t: number) => {
  const k = clamp((t - a) / (b - a))
  return k >= 1 ? 1 : (1 - Math.pow(2, -9 * k)) / (1 - Math.pow(2, -9))
}
