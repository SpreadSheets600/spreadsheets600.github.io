const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)
const LEVELS = 12
// how many rows of cells the edge takes
const EDGE = 24

// Copies the last rows of an RGBA picture into `out`, fading them into the page in dithered steps.
// Returns the row where that edge starts; everything above it stays the sharp picture.
export const dissolve = (art, out, W, H) => {
  const top = Math.max(0, H - EDGE)
  for (let y = top; y < H; y++) {
    const t = (H - y - 0.5) / EDGE
    // eased at both ends, so neither the start nor the end of the edge shows as a line
    const left = t * t * (3 - 2 * t)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      for (let c = 0; c < 3; c++) out[i + c] = art[i + c]
      // steps of opacity instead of holes: black dots in a bright picture flicker to the eye
      out[i + 3] = (Math.floor(left * LEVELS + BAYER[(y % 8) * 8 + (x % 8)]) / LEVELS) * 255
    }
  }
  return top
}
