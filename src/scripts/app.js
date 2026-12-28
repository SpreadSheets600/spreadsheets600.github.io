import { me, playlists, quips } from '../data/site.ts'
import { freshSong, live } from '../lib/presence.js'


const API = 'https://spreadsheets600-api-io.spreadsheets600.workers.dev/snapshot'
// the API is cached for 15 minutes, this answers right away
const LANYARD = 'https://api.lanyard.rest/v1/users/727012870683885578'
const $ = (s) => document.querySelector(s)
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`)
const num = (n) => Number(n ?? 0).toLocaleString('en-IN')
const ph = (code) => `<i class="ph" aria-hidden="true">&#x${code};</i>`
const all = (s) => [...document.querySelectorAll(s)]
const each = (list, fn) => (list ?? []).map(fn).join('')
const day = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' })
const time = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.round((s % 3600) / 60)}m` : `${Math.round(s / 60)}m`)
const ago = (ms) => {
  const m = Math.round((Date.now() - ms) / 6e4)
  const [n, unit] = m < 60 ? [m, 'minute'] : m < 1440 ? [Math.round(m / 60), 'hour'] : [Math.round(m / 1440), 'day']
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-n, unit)
}
const kolkata = (opts) => new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', ...opts })
// a refresh every minute must not redraw what is already right
const put = (el, html) => { if (el && el.html !== html) el.innerHTML = el.html = html }
const nums = (list, cls = '') => `<div class="nums ${cls}" style="--n:${list.length}">${each(list, ([n, label]) => `<div><b>${n}</b>${label}</div>`)}</div>`
const bars = (list, label) => {
  const max = Math.max(...list.map((x) => x[1]), 1)
  return `<ul class="hbars">${each(list, ([n, v]) => `<li><span>${esc(n)}</span><div class="t"><i style="width:${(v / max) * 100}%"></i></div><em>${label(v)}</em></li>`)}</ul>`
}

/* opening: a sharp wallpaper that turns into pixel art and falls apart into the page: late on the home page, slowly on the others */
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)
const still = matchMedia('(prefers-reduced-motion:reduce)').matches
const SHADES = 7
// where pixel art starts and ends taking over, then where the page does, as parts of the height
const [P0, P1, G0, G1] = document.body.matches('.front') ? [0.76, 0.86, 0.84, 1] : [0.3, 0.52, 0.42, 1]
const hero = $('.hero'), wall = $('#wall'), pixels = $('#pixels'), sky = $('#sky')
const clamp = (v) => Math.max(0, Math.min(1, v))
let cell, W, H, art, enter = still ? 0 : 1
let big, SW, SH, words
const fit = (canvas, size, w, h) => { Object.assign(canvas, { width: w, height: h }).style.cssText = `width:${w * size}px;height:${h * size}px` }
const measure = () => {
  const { clientWidth, clientHeight } = hero
  // fine cells for the wallpaper, bigger ones for the weather
  cell = Math.max(3, Math.round(innerWidth / 480))
  W = Math.ceil(clientWidth / cell)
  H = Math.ceil(clientHeight / cell)
  big = Math.max(innerWidth < 640 ? 4 : 5, Math.round(innerWidth / 288))
  SW = Math.ceil(clientWidth / big)
  SH = Math.ceil(clientHeight / big)
  words = $('.hero-in').offsetTop / clientHeight
  fit(pixels, cell, W, H)
  fit(sky, big, SW, SH)
  if (!wall.naturalWidth) return
  const small = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d', { willReadFrequently: true })
  small.imageSmoothingQuality = 'high'
  const { naturalWidth: w, naturalHeight: h } = wall, k = Math.max(W / w, H / h)
  small.drawImage(wall, (W - w * k) * (window.walls[window.wall][1] / 100), (H - h * k) / 2, w * k, h * k)
  art = small.getImageData(0, 0, W, H)
}
const draw = () => {
  if (!art) return
  const rise = enter + (scrollY / hero.clientHeight) * 0.25
  const out = new ImageData(W, H), d = out.data
  const top = Math.max(0, Math.min(H, Math.floor((P0 - rise) * H)))
  // the sharp picture stops where the cells take over, so the ones that fall away show the page
  wall.style.clipPath = `inset(0 0 ${wall.clientHeight - top * cell}px 0)`
  for (let y = top; y < H; y++) {
    const t = (y + 0.5) / H + rise
    const pixel = (t - P0) / (P1 - P0), gone = (t - G0) / (G1 - G0)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, b = BAYER[(y % 8) * 8 + (x % 8)]
      if (gone > b) continue
      const tone = BAYER[((y + 3) % 8) * 8 + ((x + 5) % 8)]
      for (let c = 0; c < 3; c++) d[i + c] = pixel > b ? (Math.floor((art.data[i + c] / 255) * (SHADES - 1) + tone) / (SHADES - 1)) * 255 : art.data[i + c]
      // the last cells dim as they thin out, or they end in one bright row
      d[i + 3] = 255 * Math.min(1, (1 - gone) * 2.5)
    }
  }
  pixels.getContext('2d').putImageData(out, 0, 0)
}
const settle = () => {
  draw()
  if (enter <= 0) return
  enter = enter < 0.02 ? 0 : enter * 0.8
  setTimeout(settle, 50)
}
wall.style.objectPosition = `${window.walls[window.wall][1]}% 50%`
wall.onload = () => { measure(); draw(); wall.style.opacity = 1; window.opened.then(settle) }
wall.src = `/img/wall/${window.wall}.webp`
let queued
addEventListener('scroll', () => { queued ??= requestAnimationFrame(() => { queued = null; if (scrollY < hero.clientHeight) draw() }) }, { passive: true })
new ResizeObserver(() => { measure(); draw() }).observe(hero)
document.fonts.ready.then(() => { measure(); draw() })
let above = true
new IntersectionObserver(([e]) => {
  above = e.isIntersecting
  document.body.classList.toggle('past', !above)
}, { rootMargin: '-57px 0px 0px' }).observe(hero)

/* weather: whatever Kolkata has right now, drawn in the same pixels */
const ICONS = {
  sun: ['.....#......', '.#...#...#..', '..#.....#...', '....###.....', '...#####....', '##.#####.##.', '...#####....', '....###.....', '..#.....#...', '.#...#...#..', '.....#......'],
  moon: ['....####....', '..###.......', '.###........', '.##.........', '###.........', '###.........', '####.....#..', '.####...##..', '.#########..', '..#######...', '....###.....'],
  cloud: ['............', '.....###....', '....#####...', '..#######...', '.##########.', '############', '############', '.##########.'],
  petals: ['.....##.....', '....####....', '.##.####.##.', '####.##.####', '#####..#####', '.###....###.', '...##..##...', '..########..', '..####.####.', '...##...##..'],
  rain: ['.....###....', '....#####...', '..########..', '.##########.', '############', '.##########.', '............', '..#...#...#.', '.#...#...#..', '............', '...#...#....'],
}
const icon = (name) => `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${ICONS[name].flatMap((r, y) => [...r].map((c, x) => (c === '#' ? `<path fill="currentColor" d="M${x} ${y}h1v1h-1z"/>` : ''))).join('')}</svg>`
const SKY = [[0, 'Clear'], [1, 'Mostly clear'], [2, 'Partly cloudy'], [3, 'Cloudy'], [48, 'Foggy'], [57, 'Drizzling'], [67, 'Raining'], [77, 'Snowing'], [82, 'Raining'], [99, 'Thunderstorm']]
const hour = +kolkata({ hour: '2-digit', hour12: false }) % 24
let fall = hour > 5 && hour < 18 ? 'petals' : 'fireflies', bits = []
const COUNT = { rain: 90, petals: 30, fireflies: 46 }
const spawn = () => { bits = Array.from({ length: Math.round(COUNT[fall] * Math.min(1, 0.35 + SW / 400)) }, () => ({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 0.8, p: Math.random() * 6.3 })) }
const sign = (name, text) => { $('#weather').innerHTML = icon(name) + text }
const weather = async () => {
  let w
  try { w = JSON.parse(sessionStorage.sky) } catch {}
  if (!w || Date.now() - w.at > 6e5) {
    w = { ...(await get('https://api.open-meteo.com/v1/forecast?latitude=22.57&longitude=88.36&current=temperature_2m,weather_code,is_day', 9000)).current, at: Date.now() }
    try { sessionStorage.sky = JSON.stringify(w) } catch {}
  }
  const [, name] = SKY.find(([code]) => w.weather_code <= code) ?? SKY[3]
  const wet = w.weather_code > 48
  if (asked) return
  fall = wet ? 'rain' : w.is_day ? 'petals' : 'fireflies'
  spawn()
  if ($('#weather')) sign(wet ? 'rain' : w.weather_code > 1 ? 'cloud' : w.is_day ? 'sun' : 'moon', `${name}, ${Math.round(w.temperature_2m)}°C in Kolkata`)
}
// the real sky until somebody asks for another one
let asked = 0
const ASK = [['rain', 'Rain, because you asked'], ['petals', 'Petals, because you asked'], ['fireflies', 'Fireflies, because you asked']]
if ($('#weather')) {
  sign('cloud', 'Looking at the sky')
  $('#weather').onclick = () => {
    let next
    do next = ASK[asked++ % 3]; while (next[0] === fall)
    fall = next[0]
    spawn()
    sign(fall === 'fireflies' ? 'moon' : fall, next[1])
  }
}
const brush = sky.getContext('2d')
let last = 0
const drift = (now) => {
  requestAnimationFrame(drift)
  if (now - last < 50 || !above) return
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  brush.clearRect(0, 0, SW, SH)
  for (const b of bits) {
    brush.globalAlpha = b.y > words ? 0.3 : 1
    if (fall === 'rain') {
      b.y += (dt * 150 * b.s) / SH
      b.x -= (dt * 22) / SW
      brush.fillStyle = `rgb(196 216 240/${0.3 + b.s * 0.25})`
      brush.fillRect(Math.round(b.x * SW), Math.round(b.y * SH), 1, b.s > 1 ? 4 : 2)
    } else if (fall === 'petals') {
      b.p += dt * 2.2
      b.y += (dt * 7 * b.s) / SH
      b.x += (dt * (6 + Math.sin(b.p) * 9)) / SW
      const flat = Math.sin(b.p) > 0
      brush.fillStyle = b.s > 1 ? '#ffd9e2' : '#f3a9bd'
      brush.fillRect(Math.round(b.x * SW), Math.round(b.y * SH), flat ? 2 : 1, flat ? 1 : 2)
    } else {
      b.p += dt * b.s
      b.x += (dt * Math.cos(b.p * 0.7) * 5) / SW
      b.y += (dt * Math.sin(b.p * 0.9) * 4) / SH
      const lit = clamp(0.35 + Math.sin(b.p) * 0.65), x = Math.round(b.x * SW), y = Math.round(b.y * SH)
      brush.fillStyle = `rgb(255 214 110/${lit * 0.4})`
      brush.fillRect(x - 1, y, 3, 1)
      brush.fillRect(x, y - 1, 1, 3)
      brush.fillStyle = `rgb(255 238 170/${lit})`
      brush.fillRect(x, y, 1, 1)
    }
    if (b.y > 1) { b.y = 0; b.x = Math.random() * 1.1 }
    b.x = (b.x + 1.1) % 1.1
    if (b.y < 0) b.y = 1
  }
}

/* clock, song progress */
let song = null
const clock = (ms) => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`
const tick = () => {
  if ($('#clock')) {
    $('#clock').textContent = kolkata({ hour: '2-digit', minute: '2-digit' })
    $('#day').textContent = kolkata({ weekday: 'long', day: 'numeric', month: 'long' })
  }
  $('#ftime').textContent = `${kolkata({ hour: 'numeric', minute: '2-digit', hour12: true })} in Kolkata`
  if ($('#for')) $('#for').textContent = `For ${time(Math.max(60, (Date.now() - $('#for').dataset.since) / 1000))}`
  if (!song) return
  const at = Date.now() - song.start
  for (const bar of all('.track.song i')) bar.style.width = `${Math.min(100, (at / song.duration) * 100)}%`
  if ($('#at')) $('#at').textContent = clock(Math.max(0, Math.min(at, song.duration)))
  if (at > song.duration + 4000) { data.spotify = { playing: false, lastPlayed: song }; song = null; refresh().catch(() => {}) }
}

/* face and cat */
const say = (el, text) => {
  el.textContent = text
  el.classList.add('on')
  clearTimeout(el.t)
  el.t = setTimeout(() => { el.classList.remove('on'); if (!el.matches('.bubble')) el.textContent = '' }, 2400)
}
let q = 0
const greet = () => say($('.bubble'), quips[q++ % quips.length])
if ($('#face')) $('#face').onclick = $('#face').onmouseenter = greet
let pets = 0
$('#cat').onclick = () => {
  const cat = $('#cat')
  say(cat.querySelector('span'), ['purr', 'purrrr', 'prrt', 'mew'][pets++ % 4])
  if (still) return
  for (const [n, x] of [2, 22, 42].entries()) setTimeout(() => {
    const b = Object.assign(document.createElement('b'), { className: 'heart', onanimationend: () => b.remove() })
    b.style.setProperty('--x', `${x}px`)
    cat.append(b)
  }, n * 120)
}

/* pictures open larger */
const enlarge = (img) => {
  $('#box img').src = img.src
  $('#box img').alt = img.alt
  $('#box').showModal()
}

/* picture strips: a new picture on every load, never the same one twice in a row */
for (const strip of all('.strip')) {
  const key = strip.closest('section').id
  let last
  try { last = localStorage[key] } catch {}
  const pics = strip.dataset.pics.split('|').filter((pic) => pic !== last)
  const pic = pics[Math.floor(Math.random() * pics.length)]
  try { localStorage[key] = pic } catch {}
  strip.firstChild.src = pic
}
if ($('.prose')) $('.prose').onclick = (e) => {
  const a = e.target.closest('a.zoom')
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return
  e.preventDefault()
  enlarge(a.querySelector('img'))
}
$('#box').onclick = () => $('#box').close()

/* live data */
let data = {}
const get = (url, ms) => fetch(url, { signal: AbortSignal.timeout(ms) }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
// a source can be down while the rest work, so each one only replaces its own part
const take = (raw) => { for (const [k, v] of Object.entries(raw)) if (v?.ok) data[k] = k === 'spotify' ? freshSong(v.data, raw.generatedAt) : v.data }
const refresh = async () => {
  const [api, lanyard] = await Promise.allSettled([get(API, 20000), get(LANYARD, 8000)])
  if (api.value) take(api.value)
  if (lanyard.value) {
    const { presence, song } = live(lanyard.value.data)
    if (data.discord?.presence) data.discord.presence = { ...data.discord.presence, ...presence }
    if (song) data.spotify = song
  }
  now()
  if (api.reason) throw api.reason
}

const face = (p) => `<span class="face2"><img src="${esc(p.avatarUrl)}" alt="">${p.decorationUrl ? `<img class="deco" src="${esc(p.decorationUrl)}" alt="">` : ''}<i class="st ${esc(p.status)}" role="img" aria-label="${MOOD[p.status] ?? 'Offline'}"></i></span>`
const MOOD = { online: 'Online', idle: 'Away', dnd: 'Busy, do not disturb' }
const VERB = { streaming: 'Streaming', listening: 'Listening to', watching: 'Watching', competing: 'Competing in' }
// Discord files editors under games
const EDITOR = /^(Visual Studio|VSCodium|Code$|Cursor$|Zed$|Neovim|Sublime|PyCharm|IntelliJ|Android Studio)/i
// Spotify has its own tile
const busy = (p) => (p.activity?.name && p.activity.name !== 'Spotify' ? p.activity : null)
const verb = (a) => (EDITOR.test(a.name) ? 'Working in' : VERB[a.kind] ?? 'Playing')
const tag = (p) => (p.tag ? `<span class="tag">${p.badgeUrl ? `<img src="${esc(p.badgeUrl)}" alt="">` : ''}${esc(p.tag)}</span>` : '')
// one row for everything with a cover: the song, the latest anime and the latest manga
const media = (cls, url, img, small, title, text, foot = '') => `<a class="media ${cls}" href="${esc(url)}"><img src="${esc(img)}" alt=""><div><span class="dim">${small}</span><b title="${esc(title)}">${esc(title)}</b>${text}</div>${foot}</a>`
const track = (part, cls = '') => `<span class="track ${cls}"><i style="width:${Math.min(100, part * 100)}%"></i></span>`
const EQ = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>'
const player = (s) => {
  const t = s?.playing ? s : s?.lastPlayed
  return t ? media('', t.url, t.image, s.playing ? `${EQ}Now playing` : 'Last played', t.title, `<span>${esc(t.artists)}</span>`, s.playing ? track(0, 'song') : '') : ''
}
const DM = 'https://discord.com/users/727012870683885578'
function now() {
  const { spotify: s, discord, github: g } = data
  const p = discord?.presence
  song = s?.playing ? s : null
  put($('#now-in'), `${p ? `<a class="who" href="${DM}">${face(p)}<div><div class="nm"><b>${esc(p.name)}</b></div><span class="dim">@${esc(p.username)}</span>${busy(p) ? `<span>${verb(busy(p))} ${esc(busy(p).name)}</span>` : ''}</div></a>` : ''}${player(s)}` || '<p>Could not check what I am up to. Probably automating something.</p>')
  if ($('#dc')) { discordCard(discord); spotifyCard(s) }
  $('#fpush').textContent = g ? `Last push ${ago(Date.parse(g.lastPushed.pushedAt))}.` : ''
  tick()
}

// both cards: a picture, a few lines and one row below them on each side
const half = (pic, lines, foot) => `<div class="half">${pic}<div class="lines">${lines}</div><div class="foot">${foot}</div></div>`
const line = (text) => (text ? `<span>${esc(text)}</span>` : '')
function discordCard(d) {
  const p = d?.presence
  const act = p && busy(p)
  const button = `<a class="btn" href="${DM}">${ph('e61a')}Message me</a>`
  put($('#dc'), (p ? half(face(p), `<div class="nm"><h3>${esc(p.name)}</h3><span class="medals">${each(d.profile?.badges, (b) => `<img src="https://cdn.discordapp.com/badge-icons/${esc(b.icon)}.png" alt="${esc(b.description)}" title="${esc(b.description)}">`)}</span></div><div class="nm">@${esc(p.username)}${tag(p)}</div>${line(p.custom?.text)}`, button)
    : half(`<i class="tile">${ph('e61a')}</i>`, '<h3>Discord</h3><p>Not answering right now, but messages still reach me.</p>', button))
    + (act ? half(act.image ? `<img src="${esc(act.image)}" alt="" onerror="this.style.visibility='hidden'">` : `<i class="tile">${ph(EDITOR.test(act.name) ? 'e1bc' : 'e26e')}</i>`, `<span class="dim">${verb(act)}</span><h3 title="${esc(act.name)}">${esc(act.name)}</h3>${line(act.details)}${line(act.state)}`, `${act.since ? `<span id="for" data-since="${Number(act.since)}"></span>` : ''}<i class="mochi" aria-hidden="true"></i>`)
    : '<div class="half nap"><i aria-hidden="true"></i><p>No activity right now</p></div>'))
}

// picked once, so they only change on reload
const picks = playlists.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, p]) => p)
function spotifyCard(s) {
  const t = s?.playing ? s : s?.lastPlayed
  put($('#sp'), (t ? half(`<img src="${esc(t.image)}" alt="">`, `<span class="dim">${s.playing ? `${EQ}Now playing` : 'Last played'}</span><h3 title="${esc(t.title)}">${esc(t.title)}</h3>${line(t.artists)}${line(t.album)}`, s.playing ? `${track(0, 'song')}<span id="at"></span><span>${clock(t.duration)}</span>` : `<a class="btn" href="${esc(t.url)}">${ph('e66e')}Listen on Spotify</a>`)
    : half(`<i class="tile">${ph('e66e')}</i>`, '<h3>Spotify</h3><p>Not answering right now.</p>', ''))
    + `<div class="half lists"><p>From my playlists</p>${each(picks, (p) => `<a href="https://open.spotify.com/playlist/${p.id}"><img src="/img/playlist/${p.img}.webp" alt=""><span title="${esc(p.name)}">${esc(p.name)}</span></a>`)}</div>`)
}

function github(g) {
  const days = g.calendar.contributionDays
  const live = days.map((d) => d.count).filter(Boolean).sort((a, b) => a - b)
  const cut = [0.25, 0.5, 0.75].map((x) => live[Math.floor(live.length * x)])
  const level = (c) => (c ? 1 + cut.filter((x) => c > x).length : 0)
  const start = days[0].weekday
  let seen = ''
  const months = days.flatMap((d, i) => {
    const m = d.date.slice(0, 7)
    if (m === seen || +d.date.slice(8) > 7) return []
    seen = m
    const col = Math.floor((i + start) / 7) + 1
    return col > 51 ? [] : [`<span style="grid-area:1/${col}">${day(d.date, { month: 'short' })}</span>`]
  })
  const langs = g.languages.slice(0, 6)
  const best = `Best day: ${num(g.bestDay.count)} on ${day(g.bestDay.date)}`
  put($('#gh'), `
    ${nums([[num(g.contributions), 'contributions'], [`${g.currentStreak} days`, 'current streak'], [`${g.longestStreak} days`, 'longest streak'], [num(g.repos), 'repositories'], [num(g.stars), 'stars']])}
    <div class="heat" tabindex="0" role="group" aria-label="Contributions over the last year"><div class="in"><div class="months" aria-hidden="true">${months.join('')}</div><div class="grid" aria-hidden="true">${each(days, (d, i) => `<i data-l="${level(d.count)}" data-t="${d.count ? num(d.count) : 'No'} contribution${d.count === 1 ? '' : 's'} on ${day(d.date)}" style="--c:${Math.floor((i + start) / 7)}${i ? '' : `;grid-row:${start + 1}`}"></i>`)}</div></div></div>
    <div class="read"><span id="cell">${best}</span><span class="dim">${num(g.activeDays)} active days in the last year</span></div>
    <div class="sub"><h3>Languages</h3><span class="dim">by number of repositories</span></div>
    <div class="stack" aria-hidden="true">${each(langs, (l) => `<i style="flex:${l.repos};background:${esc(l.color)}"></i>`)}</div>
    <ul class="legend">${each(langs, (l) => `<li><i style="background:${esc(l.color)}"></i>${esc(l.name)} <span class="dim">${l.repos}</span></li>`)}</ul>
    <div class="sub"><h3>Highlights</h3></div>
    <ul class="facts">${each([['Commits', g.commits], ['Pull requests', g.pullRequests], ['Issues', g.issues], ['Active days', g.activeDays], ['Average per day', g.averagePerDay], ['Repositories contributed to', g.contributedTo]], ([k, v]) => `<li>${k}<b>${num(v)}</b></li>`)}</ul>`)
  const heat = $('.heat')
  heat.scrollLeft = heat.scrollWidth
  heat.onpointerover = heat.onclick = (e) => { if (e.target.dataset.t) $('#cell').textContent = e.target.dataset.t }
  heat.onpointerleave = (e) => { if (e.pointerType === 'mouse') $('#cell').textContent = best }
}

function waka(w) {
  const max = Math.max(...w.daily.map((d) => d.seconds), 1)
  const top = w.daily.reduce((a, b) => (b.seconds > a.seconds ? b : a))
  const top3 = (list) => bars(list.slice(0, 3).map((x) => [x.name, x.seconds]), (s) => (s < 60 ? '&lt;1m' : time(s)))
  const rest = `${time(w.weekSeconds)} in the last 7 days`
  put($('#waka'), `
    ${nums([[`${num(Math.floor(w.totalSeconds / 3600))} hours`, 'all time'], [time(w.weekSeconds), 'last 7 days'], [time(w.weekSeconds / 7), 'daily average'], [time(top.seconds), top.seconds ? `best day, ${day(top.date, { weekday: 'long' })}` : 'best day']], 'four')}
    <div class="two"><div class="chart"><div class="sub"><h3>Last 7 Days</h3><span id="wk" role="status">${rest}</span></div>
    <div class="week">${each(w.daily, (d) => `<button data-t="${time(d.seconds)} on ${day(d.date, { weekday: 'long', day: 'numeric', month: 'short' })}" aria-label="${time(d.seconds)} on ${day(d.date, { weekday: 'long' })}"><span class="c"><i style="height:${(d.seconds / max) * 100}%"></i></span>${day(d.date, { weekday: 'short' })}</button>`)}</div></div>
    <div><div class="sub"><h3>Top Projects</h3></div>${top3(w.projects)}
    <div class="sub"><h3>Top Languages</h3></div>${top3(w.languages)}</div></div>`)
  const week = $('.week')
  week.onpointerover = week.onclick = (e) => { const b = e.target.closest('button'); if (b) $('#wk').textContent = b.dataset.t }
  week.addEventListener('focusin', week.onclick)
  week.onpointerleave = (e) => { if (e.pointerType === 'mouse') $('#wk').textContent = rest }
}

const STATUS = { COMPLETED: 'finished', CURRENT: 'in progress', PLANNING: 'planned', PAUSED: 'paused', DROPPED: 'dropped', REPEATING: 'on repeat' }
function anilist(a) {
  const latest = (kind, unit, x) => (x ? media('', `https://anilist.co/${kind}/${x.mediaId}`, x.cover ?? `https://img.anili.st/media/${x.mediaId}`, `Latest ${kind}, ${ago(x.updatedAt * 1000)}`, x.title, `<span>${unit} ${x.progress}${x.total ? ` of ${x.total}` : ''}${STATUS[x.status] ? `, ${STATUS[x.status]}` : ''}</span>${track(x.progress / x.total, x.total ? '' : 'none')}`) : '')
  if (a.user?.name) $('#al').href = `https://anilist.co/user/${encodeURIComponent(a.user.name)}`
  put($('#ani'), `
    ${nums([[num(a.anime.count), 'anime'], [num(a.anime.episodesWatched), 'episodes'], [a.anime.daysWatched.toFixed(1), 'days watched'], [num(a.manga.count), 'manga'], [num(a.manga.chaptersRead), 'chapters'], [num(a.manga.volumesRead), 'volumes']])}
    <div class="duo">${latest('anime', 'Episode', a.latestAnime)}${latest('manga', 'Chapter', a.latestManga)}</div>`)
}

let won = []
const spot = (i) => `background-position:${((i % 17) / 16) * 100}% ${(Math.floor(i / 17) / 9) * 100}%`
function steam(s) {
  // the newer store pages keep their pictures under other names
  const art = (g) => (g.appid === 3513350 ? '/img/w126.webp' : `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/header.jpg`)
  // 480 is Spacewar, Steam's own test app: no store page, no picture
  const games = (label, list) => {
    const rows = list.filter((g) => g.appid !== 480).slice(0, 3).map((g) => [g, g.totalMinutes ?? g.minutes])
    const max = Math.max(...rows.map((r) => r[1]), 1)
    return `<div><h3>${label}</h3><ul class="plays">${each(rows, ([g, m]) => `<li><a href="https://store.steampowered.com/app/${g.appid}"><img src="${art(g)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><b title="${esc(g.name)}">${esc(g.name)}</b><span class="dim">${s.game === g.name ? 'now' : m < 60 ? `${m}m` : `${num(Math.round(m / 60))}h`}</span>${track(m / max)}</a></li>`)}</ul></div>`
  }
  const a = s.achievements
  // the latest and the rarest come first, then a few from all over the list
  const at = (x) => won.findIndex(([n, , g]) => n === x?.name && g === x.game)
  const row = [...new Set([at(a.latest), at(a.rarest), ...won.map((_, i) => i).filter((i) => i % 8 === 0)])].filter((i) => i >= 0).slice(0, 5)
  const trophy = (i) => {
    const [name, how, game] = won[i]
    const label = esc(`${i === at(a.latest) ? 'Latest: ' : i === at(a.rarest) ? 'Rarest: ' : ''}${name} (${game}). ${how}`)
    return `<i class="ach" role="img" aria-label="${label}" title="${label}" style="${spot(i)}"></i>`
  }
  put($('#steam'), `
    ${nums([[num(s.ownedGames), 'games'], [num(s.totalHours), 'hours played'], [num(s.backlog), 'never opened'], [num(a.unlocked), 'achievements'], [num(a.perfect), 'perfected'], [s.averageHours, 'hours a game']])}
    <div class="two">${games('Most Played', s.topGames)}${games('Recently Played', s.recent)}</div>
    <div class="two few"><div><h3>Achievements</h3><p>${num(a.unlocked)} of ${num(a.total)}, ${Math.round(a.percent)}%</p><div class="done">${each(row, trophy)}</div></div>
    <div><h3>Badges</h3><p>Level ${num(s.level)}, ${num(s.xpNeeded)} XP to go</p><div class="done">${each(s.badgeList?.slice(0, 5), (b) => `<img src="${esc(b.image)}" alt="${esc(b.name)}" title="${esc(b.name)}" loading="lazy">`)}</div></div></div>`)
}

/* a preview beside the pointer, or beside the link for people on a keyboard */
const card = $('#peek')
const about = {
  GitHub: () => data.github && [data.github.avatarUrl, 'SpreadSheets600', data.github.bio, [[data.github.repos, 'repos'], [data.github.stars, 'stars'], [data.github.followers, 'followers']]],
  Steam: () => data.steam && [data.steam.avatar, data.steam.name, `Level ${data.steam.level}`, [[data.steam.ownedGames, 'games'], [data.steam.totalHours, 'hours'], [data.steam.achievements.perfect, 'perfect']]],
  AniList: () => data.anilist?.user && [data.anilist.user.avatar, data.anilist.user.name, data.anilist.user.about, [[data.anilist.anime.count, 'anime'], [data.anilist.anime.episodesWatched, 'episodes'], [data.anilist.manga.count, 'manga']], data.anilist.user.bannerImage],
}
let held = null
const hide = () => { held = null; card.classList.remove('on') }
const show = (a) => {
  if (a === held) return true
  const { pic, words, foot, who, at, says } = a.dataset
  if (who) {
    const x = says ? ['/img/icon.png', at, says, []] : about[who]?.()
    if (!x) return hide()
    const [face, name, line, list, banner] = x
    card.innerHTML = `${banner ? `<img src="${esc(banner)}" alt="">` : ''}<div><div class="top"><img src="${esc(face)}" alt=""><div><b>${esc(name)}</b>${esc(line)}</div></div>${list.length ? `<dl>${each(list, ([n, l]) => `<dd><b>${num(n)}</b>${l}</dd>`)}</dl>` : ''}</div>`
  } else card.innerHTML = `${pic ? `<img src="${pic}" alt="">` : ''}<div><p>${esc(words)}</p>${foot ? `<p class="dim">${esc(foot)}</p>` : ''}</div>`
  held = a
  card.classList.add('on')
  return true
}
const beside = (x, y) => {
  const w = card.offsetWidth, h = card.offsetHeight
  const left = x + 24 + w > innerWidth - 12 ? x - 24 - w : x + 24
  card.style.translate = `${Math.max(12, left)}px ${Math.max(80, Math.min(innerHeight - h - 12, y - h / 3))}px`
}
const PEEK = '[data-words],[data-who]'
if (matchMedia('(hover:hover)').matches) {
  addEventListener('pointermove', (e) => {
    const a = e.pointerType === 'mouse' && e.target.closest?.(PEEK)
    if (a ? show(a) : held && hide()) beside(e.clientX, e.clientY)
  }, { passive: true })
  document.documentElement.onpointerleave = hide
  addEventListener('focusin', (e) => {
    const a = e.target.closest(PEEK)
    if (!a?.matches(':focus-visible') || !show(a)) return hide()
    const r = a.getBoundingClientRect()
    beside(r.right - 40, r.top + r.height / 2)
  })
  addEventListener('scroll', hide, { passive: true })
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide() })
}

/* search */
let ITEMS = []
let hits = [], sel = 0
const showHits = () => {
  const words = $('#q').value.trim().toLowerCase()
  hits = ITEMS.filter((i) => `${i[0]} ${i[1]}`.toLowerCase().includes(words)).slice(0, 40)
  sel = Math.min(sel, Math.max(0, hits.length - 1))
  $('#hits').innerHTML = each(hits, ([n, k], i) => `<li role="option" id="h${i}" data-i="${i}" aria-selected="${i === sel}">${esc(n)}<span>${k}</span></li>`) || '<li>Nothing found</li>'
  $('#q').setAttribute('aria-activedescendant', hits.length ? `h${sel}` : '')
  $(`#h${sel}`)?.scrollIntoView({ block: 'nearest' })
}
const openSearch = async () => {
  $('#q').value = ''
  sel = 0
  $('#pal').showModal()
  if (!ITEMS.length) ITEMS = await get('/search.json', 9000).catch(() => [])
  showHits()
}
const pick = (i) => { if (!hits[i]) return; $('#pal').close(); location.href = hits[i][2] }
$('#find').onclick = openSearch
$('#q').oninput = () => { sel = 0; showHits() }
$('#q').onkeydown = (e) => {
  if (e.key === 'Enter') { e.preventDefault(); pick(sel) }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
  e.preventDefault()
  sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1)
  showHits()
}
$('#hits').onclick = (e) => pick(e.target.closest('li')?.dataset.i)
$('#pal').onclick = (e) => { if (e.target === $('#pal')) $('#pal').close() }
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!$('dialog[open]')) openSearch() }
})

/* the now card sits beside the page when there is room, inside it when not */
const wide = matchMedia('(min-width:1360px)')
const slot = $('#now-slot')
const place = () => {
  const inside = slot && !wide.matches
  ;(inside ? slot : document.body).append($('#now'))
  $('#now').classList.toggle('in', !!inside)
}
wide.onchange = place
place()

const spots = all('main section[id], .prose h2')
if (spots.length > 2) $('#index').innerHTML = each(spots, (s) => `<a href="#${s.id}">${esc((s.querySelector('h2') ?? s).textContent)}</a>`)
const tabs = all('#index a')
const mark = () => {
  let i = spots.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.35)
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 40) i = spots.length - 1
  tabs.forEach((a, k) => (k === Math.max(i, 0) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
}
// on a phone the search button steps aside while you read down
let was = 0
addEventListener('scroll', () => {
  if (Math.abs(scrollY - was) > 6) document.body.classList.toggle('down', scrollY > was && scrollY > 80)
  was = scrollY
  mark()
}, { passive: true })
mark()

/* all repositories */
if ($('#repos')) {
  const rows = [...$('#repos').children]
  let open = false
  const sift = () => {
    const words = $('#rq').value.trim().toLowerCase()
    const found = rows.filter((r) => r.firstElementChild.textContent.toLowerCase().includes(words))
    const shown = new Set(open || words ? found : found.slice(0, 12))
    rows.forEach((r) => (r.hidden = !shown.has(r)))
    $('#rn').textContent = found.length ? `${found.length} ${found.length === 1 ? 'repository' : 'repositories'}` : 'Nothing matches. Try a shorter word.'
    $('#more').hidden = shown.size === found.length
  }
  $('#rq').oninput = sift
  $('#more').onclick = () => { open = true; sift(); rows[12].querySelector('a').focus() }
  sift()
}

/* copy */
if ($('#copy')) {
  const out = $('#copy span'), label = out.textContent
  $('#copy').onclick = async () => {
    out.textContent = await navigator.clipboard.writeText($('#prompt').innerText).then(() => 'Copied', () => 'Could not copy. Select the text instead.')
    setTimeout(() => (out.textContent = label), 2400)
  }
}

/* contact */
if ($('#mail')) $('#mail').onsubmit = async (e) => {
  e.preventDefault()
  const form = e.target, btn = form.querySelector('button'), out = $('#sent')
  btn.disabled = true
  out.textContent = 'Sending…'
  const ok = await fetch('/api/contact', { method: 'POST', body: new FormData(form) }).then((r) => r.ok, () => false)
  btn.disabled = false
  if (ok) form.reset()
  if (ok) out.textContent = 'Sent. I will write back soon.'
  else out.innerHTML = `That did not send. Please email me at <a href="mailto:${me.mail}">${me.mail}</a>.`
}

/* guestbook: signed with a GitHub account, kept in a database (see ../guestbook) */
if ($('#sign')) {
  const BOOK = '/api/guestbook'
  const tell = (text) => { $('#signed').textContent = text }
  const ask = (path, opts) => fetch(BOOK + path, opts).then(async (r) => {
    const out = await r.json()
    if (!r.ok) throw new Error(out.error)
    return out
  })
  const photo = (u) => `<img src="https://avatars.githubusercontent.com/u/${+u.id}?s=96" alt="" width="48" height="48" loading="lazy">`
  let mine = null
  const open = async () => {
    const { me: user, entries } = await ask('')
    $('#total').textContent = entries.length ? `${entries.length} ${entries.length === 1 ? 'note' : 'notes'}` : ''
    $('#book').innerHTML = each(entries, (g) => `<li>${photo({ id: g.user })}<div><a href="https://github.com/${esc(g.login)}"><b>${esc(g.login)}</b></a><span class="dim">${day(new Date(g.at).toISOString().slice(0, 10))}</span><p>${esc(g.body)}</p></div>${g.canDelete ? `<button data-id="${g.id}" aria-label="Delete the note by ${esc(g.login)}">${ph('e4a6')}</button>` : ''}</li>`) || '<li class="none">No notes yet. Yours would be the first.</li>'
    // a half-written note must survive the list being drawn again
    if (mine === (user?.login ?? '')) return
    mine = user?.login ?? ''
    $('#sign').innerHTML = user
      ? `<form class="form pen">${photo(user)}<label class="wide">Signing as ${esc(user.login)}<textarea name="body" rows="3" maxlength="280" required placeholder="Up to 280 letters, no links"></textarea></label><div class="send wide"><button class="btn main">Sign the book</button><button class="btn" type="button" id="out">Sign out</button></div></form>`
      : `<div class="gate"><p>Sign in with GitHub to leave a note. Your name and picture go next to it, so everyone can see who wrote what.</p><a class="btn main" href="${BOOK}/login">${ph('e576')}Sign in with GitHub</a></div>`
  }
  const act = (path, opts, done) => ask(path, opts).then(async () => { await open(); tell(done); return true }).catch((e) => tell(e.message || 'That did not work. Try again in a minute.'))
  $('#sign').onsubmit = async (e) => {
    e.preventDefault()
    const btn = e.target.querySelector('button')
    btn.disabled = true
    const ok = await act('', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body: e.target.body.value }) }, 'Signed. Thank you!')
    btn.disabled = false
    if (ok) e.target.reset()
  }
  $('#sign').onclick = (e) => { if (e.target.closest('#out')) act('/logout', { method: 'POST' }, 'Signed out.') }
  $('#book').onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    // the first press asks, the second deletes
    if (!b.matches('.sure')) { b.classList.add('sure'); b.textContent = 'Delete?'; b.onblur = open; return }
    b.onblur = null
    act(`/${b.dataset.id}`, { method: 'DELETE' }, 'Note deleted.')
  }
  open().catch(() => { $('#sign').innerHTML = '<div class="gate"><p>The guestbook is not answering right now. Please try again later.</p></div>' })
}

/* numbers count up and charts draw themselves the first time they are seen */
const inView = new Set()
const reveal = (el) => {
  if (!el.html || el.seen) return
  el.seen = true
  if (still) return
  el.classList.add('wave')
  setTimeout(() => el.classList.remove('wave'), 1800)
  const goals = [...el.querySelectorAll('.nums b')].map((b) => [b, b.textContent]), t0 = performance.now()
  const step = (t) => {
    const k = 1 - (1 - clamp((t - t0) / 900)) ** 3
    for (const [b, text] of goals) b.textContent = k < 1 ? text.replace(/[\d,]+(\.\d+)?/g, (n, dec) => { const v = parseFloat(n.replaceAll(',', '')) * k; return dec ? v.toFixed(dec.length - 1) : num(Math.round(v)) }) : text
    if (k < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
const watch = new IntersectionObserver((list) => {
  for (const e of list) {
    inView[e.isIntersecting ? 'add' : 'delete'](e.target)
    if (e.isIntersecting) reveal(e.target)
  }
}, { rootMargin: '0px 0px -18% 0px' })
all('.load').forEach((el) => watch.observe(el))

function stats() {
  // the previews on the social links open instantly only if their pictures are already here
  if ($('.social')) for (const src of [data.github?.avatarUrl, data.steam?.avatar, data.anilist?.user?.avatar, data.anilist?.user?.bannerImage]) if (src) new Image().src = src
  if ($('#gh')) github(data.github)
  if ($('#waka')) waka(data.wakatime)
  if ($('#ani')) anilist(data.anilist)
  if ($('#steam')) steam(data.steam)
  inView.forEach(reveal)
}

weather().catch(() => { if ($('#weather') && !asked) sign('cloud', 'Change the weather') })
spawn()
if (!still) requestAnimationFrame(drift)
tick()
setInterval(tick, 1000)
import('./garden.js').then(({ garden }) => garden($('#end'), window.walls[window.wall][0], still))
import('./pixelblast.js').then(({ pixelBlast }) => pixelBlast($('#blast'), { color: window.walls[window.wall][0], dpr: 1 }))
Promise.all([get('/snapshot.json', 9000), $('#steam') && get('/ach.json', 9000).catch(() => [])]).then(([saved, list]) => {
  won = list ?? []
  take(saved)
  stats()
  // sections above a linked one just grew, so go back to it
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  mark()
}).catch(() => {}).then(refresh).then(stats).catch(() => {
  if (!data.github) all('.load:empty').forEach((el) => { el.innerHTML = '<p>These numbers could not load. Refresh to try again.</p>' })
})
setInterval(() => document.hidden || refresh().then(stats).catch(() => {}), 6e4)
