import assert from 'node:assert/strict'
import test from 'node:test'

import { dissolve } from '../src/lib/pixels.js'

test('the header picture ends in a short, uneven edge at the bottom', () => {
  const W = 300, H = 300
  const out = new Uint8ClampedArray(W * H * 4)
  const top = dissolve(new Uint8ClampedArray(W * H * 4).fill(200), out, W, H)
  const filled = (y) => Array.from({ length: W }, (_, x) => out[(y * W + x) * 4 + 3]).filter(Boolean).length
  assert.ok(top > H * 0.9)
  assert.equal(filled(top - 1), 0)
  assert.equal(filled(top), W)
  assert.ok(filled(H - 1) > 0 && filled(H - 1) < W / 2)
})
