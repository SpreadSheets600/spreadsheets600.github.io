// the edge is made of square blocks: cells per block, and blocks from top to bottom
const BLOCK = 3
const ROWS = 5

// always the same "random" number for the same column, so the edge never moves
const noise = (n) => {
  const v = Math.sin(n * 127.1) * 43758.5453
  return v - Math.floor(v)
}

// Ends an RGBA picture in uneven columns of blocks, like a skyline upside down, and writes them into `out`.
// Returns the row where the blocks start; everything above it stays the sharp picture.
export const dissolve = (art, out, W, H) => {
  const top = Math.max(0, H - BLOCK * ROWS)
  for (let x = 0; x < W; x++) {
    const column = Math.floor(x / BLOCK)
    // pairs of columns share part of their length, which gives wider steps between the thin ones
    const length = 1 + Math.floor((noise(column) * 0.5 + noise(1000 + (column >> 1)) * 0.5) * ROWS)
    for (let y = top; y < H; y++) {
      const row = Math.floor((y - top) / BLOCK)
      if (row >= length) break
      const middle = (Math.min(H - 1, top + row * BLOCK + 1) * W + Math.min(W - 1, column * BLOCK + 1)) * 4
      const i = (y * W + x) * 4
      for (let c = 0; c < 3; c++) out[i + c] = art[middle + c]
      // the tip of each column is half faded, which keeps the edge soft
      out[i + 3] = row === length - 1 ? 128 : 255
    }
  }
  return top
}
