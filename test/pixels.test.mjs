import assert from 'node:assert/strict'
import test from 'node:test'

import { dissolve } from '../src/lib/pixels.js'

test('the header picture only fades in a short edge at the bottom', () => {
  const W = 8, H = 300
  const out = new Uint8ClampedArray(W * H * 4)
  const top = dissolve(new Uint8ClampedArray(W * H * 4).fill(200), out, W, H)
  const alpha = (y) => Array.from({ length: W }, (_, x) => out[(y * W + x) * 4 + 3]).reduce((a, b) => a + b) / W
  assert.ok(top > H * 0.9)
  assert.equal(alpha(top - 1), 0)
  assert.ok(alpha(top) > 220)
  assert.ok(alpha(H - 1) < 30)
})
