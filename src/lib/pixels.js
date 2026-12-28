const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)
const SHADES = 7

// Copies an RGBA picture into `out`: sharp at the top, then pixel art, then falling apart.
// `zones` says where pixel art starts and ends taking over, then where the background does, as parts of the height.
export const dissolve = (art, out, W, H, [P0, P1, G0, G1], rise = 0) => {
  const top = Math.max(0, Math.min(H, Math.floor((P0 - rise) * H)))
  for (let y = top; y < H; y++) {
    const t = (y + 0.5) / H + rise
    const pixel = (t - P0) / (P1 - P0), gone = (t - G0) / (G1 - G0)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, b = BAYER[(y % 8) * 8 + (x % 8)]
      if (gone > b) continue
      const tone = BAYER[((y + 3) % 8) * 8 + ((x + 5) % 8)]
      for (let c = 0; c < 3; c++) out[i + c] = pixel > b ? (Math.floor((art[i + c] / 255) * (SHADES - 1) + tone) / (SHADES - 1)) * 255 : art[i + c]
      // the last cells dim as they thin out, or they end in one bright row
      out[i + 3] = 255 * Math.min(1, (1 - gone) * 2.5)
    }
  }
  return top
}
