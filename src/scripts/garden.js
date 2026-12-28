// the word at the bottom: type, and pixel plants grow out of the letters. Idea from type-garden.vercel.app, drawn here from scratch
const HOME = 'SpreadSheets600'
// the font sits on a 27 dot grid. One plant pixel is two of those dots, and rows count plant pixels
const DOTS = 27, WIDE = 32
const ROWS = 40, BASE = 27, CAP = 19
const GREEN = '#4a9460', LEAF = '#75c07f'
const FLOWERS = {
  rose: ['..3322...', '.3222222.', '322111222', '321233122', '221321122', '221222112', '.2211112.', '.1222221.', '..11111..'],
  lily: ['3...3...3', '.3.2.2.3.', '3.22222.3', '.2212122.', '..21412..', '3.22122.3', '.3.222.3.', '...3.3...'],
  daisy: ['..33..', '.3333.', '334433', '334433', '.3333.', '..33..'],
  bell: ['..2..', '.232.', '.232.', '22322', '21212'],
  bud: ['.3.', '232', '222', '.1.'],
}
// what grows from each letter in turn: flower, how tall, and which way
const PLANTS = [['rose', 15, -1], ['', 13, -1], ['daisy', 7, 1], ['lily', 18, -1], ['bud', 14, -1], ['rose', 8, 1], ['daisy', 16, -1], ['', 8, 1], ['bell', 13, -1]]
const STEP = 45

const mix = (hex, to, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('')}`
const cell = (x, y, color, at, layer) => ({ x, y, color, at, layer, fade: Math.random() })

export const garden = (box, accent, still) => {
  const [canvas, input] = box.children, c = canvas.getContext('2d')
  // a green flower would get lost in the leaves
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16)), color = g > r && g > b ? '#ee8fb0' : accent
  const petals = { 1: mix(color, 0, 0.42), 2: color, 3: mix(color, 255, 0.45), 4: '#f6d77a' }
  const pointer = { x: -99, y: -99 }
  let size, ratio, cols, letters = [], dying = [], ends, planted = 0, seen = false, last = 0

  // letters are drawn 4 times too big, then read from the middle of every dot
  const pen = Object.assign(document.createElement('canvas'), { width: WIDE * 4, height: ROWS * 8 }).getContext('2d', { willReadFrequently: true })
  const font = () => { pen.font = `${DOTS * 4}px "Jersey 15"` }
  const wide = (ch) => (font(), Math.round(pen.measureText(ch).width / 4))
  const width = (list) => list.reduce((sum, l) => sum + (l.w ?? wide(l)), 0)

  const vine = (w) => {
    const [flower, tall, way] = PLANTS[planted++ % PLANTS.length], cells = []
    const lean = Math.random() < 0.5 ? -1 : 1, from = Math.floor(w / 4)
    const length = tall + Math.floor(Math.random() * 3)
    let x = from, y = way < 0 ? BASE - 1 : BASE - 3
    for (let s = 0; s < length; s++) {
      y += way
      x = from + Math.round(lean * Math.sin(s / 2.6) * 1.8)
      cells.push(cell(x, y, GREEN, s * STEP, 0))
      // leaves only where they are clear of the word, one on each side in turn
      if (way > 0 ? s !== 4 : y > CAP - 1 || (CAP - y) % 4 !== 1 || s > length - 3) continue
      const side = (CAP - y) % 8 === 1 ? lean : -lean
      for (const [dx, dy, color] of [[1, 0, GREEN], [1, -1, LEAF], [2, -1, GREEN], [2, -2, LEAF], [3, -2, LEAF], [3, -3, LEAF]]) cells.push(cell(x + side * dx, y + dy, color, s * STEP + 150 + dx * 60, 0))
    }
    const art = FLOWERS[flower] ?? []
    const cx = (art[0]?.length - 1) / 2, cy = (art.length - 1) / 2
    art.forEach((row, j) => [...row].forEach((p, i) => {
      if (p !== '.') cells.push(cell(x + i - Math.floor(cx), y + j - Math.floor(cy), petals[p], length * STEP + Math.hypot(i - cx, j - cy) * 110, 2))
    }))
    return cells
  }
  const tendril = (side) => {
    const path = Array.from({ length: 8 }, (_, s) => [s + 1, Math.round(Math.sin(s / 2) * 1.4)])
    path.push([9, -2], [10, -3], [10, -4], [9, -5], [8, -5], [7, -4], [8, -3])
    const cells = path.map(([x, y], s) => cell(side * x, BASE - 4 + y, GREEN, s * STEP, 0))
    for (const [x, y] of [[3, -1], [4, -2], [5, -2], [4, -1]]) cells.push(cell(side * x, BASE - 5 + y, LEAF, 400 + x * 60, 0))
    return cells
  }
  const sprout = (ch, born) => {
    const w = wide(ch)
    pen.clearRect(0, 0, WIDE * 4, ROWS * 8)
    pen.fillText(ch, 8, BASE * 8)
    const px = pen.getImageData(0, 0, WIDE * 4, ROWS * 8).data, cells = []
    for (let y = 0; y < ROWS * 2; y++) for (let x = 0; x < WIDE; x++) {
      if (px[((y * 4 + 2) * WIDE * 4 + x * 4 + 2) * 4 + 3] > 110) cells.push(cell(x - 2, y, '#f1f1f3', Math.random() * 200, 1))
    }
    if (cells.length) cells.push(...vine(w))
    return { ch, w, cells, born }
  }
  const left = () => Math.floor((cols - width(letters)) / 2)
  // every plant with the column it stands in
  const spots = () => {
    let x = left()
    const list = letters.map((l) => ({ ...l, x: (x += l.w) - l.w }))
    return letters.length ? [{ ...ends[0], x: left() }, ...list, { ...ends[1], x: x - 2 }] : []
  }

  const paint = (t) => {
    c.clearRect(0, 0, canvas.width, canvas.height)
    // vines, then letters with a clear edge around them so the word stays readable, then flowers
    const layers = [[], [], []], taken = new Set()
    for (const s of [...spots(), ...dying]) for (const p of s.cells) {
      if (!still && (t - s.born < p.at || (t - s.gone) / 450 > p.fade)) continue
      const k = p.layer === 1 ? 1 : 2, x = s.x + p.x * k, y = p.y * k
      layers[p.layer].push([x, y, p.color, k])
      if (k === 1) for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) taken.add(`${x + i},${y + j}`)
    }
    layers[0] = layers[0].filter(([x, y]) => !taken.has(`${x},${y}`))
    for (const [x, y, color, k] of layers.flat()) {
      const dx = x - pointer.x, dy = y - pointer.y, far = Math.hypot(dx, dy) || 1
      const push = far < 12 ? (12 - far) * 0.8 : 0
      c.fillStyle = color
      c.fillRect((x + Math.round((dx / far) * push)) * size, (y + Math.round((dy / far) * push)) * size, k * size, k * size)
    }
    if (document.activeElement !== input || (!still && t % 1000 > 600)) return
    c.fillStyle = accent
    c.fillRect((left() + width(letters.slice(0, input.selectionEnd))) * size, CAP * 2 * size, 2 * size, (BASE - CAP) * 2 * size)
  }
  const run = (t) => {
    if (!seen) return
    requestAnimationFrame(run)
    if (t - last < 40) return
    last = t
    dying = dying.filter((d) => t - d.gone < 500)
    paint(t)
  }

  // letters that stay keep their plants, the others wither
  const write = (text) => {
    const now = performance.now(), next = [...text], old = letters
    while (width(next) > cols - 6) next.pop()
    let a = 0, z = 0
    while (a < next.length && a < old.length && old[a].ch === next[a]) a++
    while (z < Math.min(next.length, old.length) - a && old.at(-1 - z).ch === next.at(-1 - z)) z++
    if (!still) dying.push(...spots().slice(1, -1).slice(a, old.length - z).map((l) => ({ ...l, gone: now })))
    if (!old.length) ends = [-1, 1].map((side) => ({ cells: tendril(side), born: now + 300 }))
    letters = [...old.slice(0, a), ...next.slice(a, next.length - z).map((ch, i) => sprout(ch, now + i * 80)), ...old.slice(old.length - z)]
    if (still) paint(0)
    return next.join('')
  }
  const fit = () => {
    ratio = devicePixelRatio
    size = Math.max(1, Math.floor((box.clientWidth * ratio) / 190))
    cols = Math.floor((box.clientWidth * ratio) / size)
    Object.assign(canvas, { width: cols * size, height: ROWS * 2 * size }).style.width = `${(cols * size) / ratio}px`
    paint(performance.now())
  }

  document.fonts.load('15px "Jersey 15"').then(() => {
    new ResizeObserver(fit).observe(box)
    new IntersectionObserver(([e]) => {
      const was = seen
      seen = e.isIntersecting
      if (!seen || was) return
      if (!letters.length) input.value = write(HOME)
      if (!still) requestAnimationFrame(run)
    }, { threshold: 0.3 }).observe(box)
  })
  input.oninput = () => { input.value = write(input.value) }
  input.onfocus = () => { input.select(); if (still) paint(0) }
  input.onblur = () => { if (!input.value.trim()) input.value = write(HOME); else if (still) paint(0) }
  box.onpointermove = (e) => { const r = canvas.getBoundingClientRect(); pointer.x = ((e.clientX - r.left) * ratio) / size; pointer.y = ((e.clientY - r.top) * ratio) / size; if (still) paint(0) }
  box.onpointerleave = () => { pointer.x = pointer.y = -99; if (still) paint(0) }
}
