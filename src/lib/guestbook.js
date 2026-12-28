// The guestbook API: sign in with GitHub, sign once a day, delete your own notes (the owner can delete any).
// Signed and deleted notes are also sent to DISCORD_WEBHOOK_URL, when it is set.
// handle(request, env) needs: DB (a D1 database with schema.sql), OWNER_ID, SESSION_SECRET, GITHUB_CLIENT_ID,
// GITHUB_CLIENT_SECRET and PAGE (where to land after signing in). It answers every path under /api/guestbook.
import { notify } from './discord.js'

const DAY = 86_400_000
// deleting gives the turn back, so this is what stops somebody from flooding Discord
const TRIES = 10
const LIMIT = 280
const utf8 = new TextEncoder()
const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
const bytes = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
const key = (secret) => crypto.subtle.importKey('raw', utf8.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])

const cookie = (url, name, value, seconds) => {
  const local = ['localhost', '127.0.0.1'].includes(url.hostname)
  return `${name}=${value}; Path=/api/guestbook; Max-Age=${seconds}; HttpOnly; SameSite=Lax${local ? '' : '; Secure'}`
}
const readCookie = (request, name) => request.headers.get('Cookie')?.split('; ').find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1)

const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
const fail = (status, error) => json({ error }, status)
const go = (to, cookies = []) => {
  const headers = new Headers({ Location: to, 'Cache-Control': 'no-store' })
  for (const c of cookies) headers.append('Set-Cookie', c)
  return new Response(null, { status: 302, headers })
}

export async function startSession(url, env, user) {
  const body = b64(utf8.encode(JSON.stringify({ id: user.id, login: user.login, until: Date.now() + 7 * DAY })))
  const mark = await crypto.subtle.sign('HMAC', await key(env.SESSION_SECRET), utf8.encode(body))
  return cookie(url, 'gb', `${body}.${b64(new Uint8Array(mark))}`, 7 * 86_400)
}

async function whoIs(request, env) {
  const [body, mark] = readCookie(request, 'gb')?.split('.') ?? []
  if (!body || !mark) return null
  try {
    if (!(await crypto.subtle.verify('HMAC', await key(env.SESSION_SECRET), bytes(mark), utf8.encode(body)))) return null
    const user = JSON.parse(new TextDecoder().decode(bytes(body)))
    return user.until > Date.now() ? user : null
  } catch {
    return null // a cookie somebody edited by hand
  }
}

function login(url, env) {
  const state = crypto.randomUUID()
  const query = new URLSearchParams({ client_id: env.GITHUB_CLIENT_ID, redirect_uri: `${url.origin}/api/guestbook/callback`, state })
  return go(`https://github.com/login/oauth/authorize?${query}`, [cookie(url, 'gb_state', state, 600)])
}

async function callback(request, url, env) {
  const state = readCookie(request, 'gb_state'), code = url.searchParams.get('code')
  // no code means the visitor pressed cancel on GitHub
  if (!code || !state || state !== url.searchParams.get('state')) return go(env.PAGE)
  const token = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
  }).then((r) => r.json())
  if (!token.access_token) return go(env.PAGE)
  const reply = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${token.access_token}`, 'User-Agent': 'guestbook' } })
  if (!reply.ok) return go(env.PAGE)
  const { id, login: name } = await reply.json()
  return go(env.PAGE, [await startSession(url, env, { id, login: name }), cookie(url, 'gb_state', '', 0)])
}

// control characters, and the ones that turn text around, have no place in a note
const clean = (text) => text.replace(/[\u202a-\u202e\u2066-\u2069]/g, '').replace(/[\s\p{Cc}]+/gu, ' ').trim()

// a note is kept even when Discord does not answer
const report = (env, title, description) => env.DISCORD_WEBHOOK_URL && notify(env.DISCORD_WEBHOOK_URL, { title, description })

async function sign(request, env, user) {
  const sent = await request.json().catch(() => null)
  if (typeof sent?.body !== 'string') return fail(400, 'Write something first.')
  const body = clean(sent.body)
  if (!body) return fail(400, 'Write something first.')
  if (body.length > LIMIT) return fail(400, `Please keep it under ${LIMIT} letters.`)
  if (/https?:|www\./i.test(body)) return fail(400, 'Please leave links out.')
  const now = Date.now()
  // one statement, so two quick presses cannot both get in
  const { meta } = await env.DB.prepare(`INSERT INTO entries (user_id, login, body, created_at) SELECT ?1, ?2, ?3, ?4
    WHERE (SELECT count(body) = 0 AND count(*) < ?6 FROM entries WHERE user_id = ?1 AND created_at > ?5)`).bind(user.id, user.login, body, now, now - DAY, TRIES).run()
  if (!meta.changes) return fail(429, 'One note a day. Delete your last one to write it again, or come back tomorrow.')
  await report(env, `${user.login} signed the guestbook`, body)
  return json({ ok: true }, 201)
}

async function remove(id, env, user) {
  const { results: [note] } = await env.DB.prepare('SELECT user_id, login, body FROM entries WHERE id = ?1').bind(id).all()
  // the text goes, the row stays and counts towards TRIES
  const { meta } = await env.DB.prepare('UPDATE entries SET body = NULL WHERE id = ?1 AND body IS NOT NULL AND (user_id = ?2 OR ?3)')
    .bind(id, user.id, isOwner(env, user) ? 1 : 0).run()
  if (!meta.changes) return fail(404, 'That note is not there, or it is not yours.')
  await report(env, note.user_id === user.id ? `${note.login} deleted their note` : `${user.login} deleted the note by ${note.login}`, note.body)
  return json({ ok: true })
}

const isOwner = (env, user) => String(user?.id) === String(env.OWNER_ID)

async function list(env, user) {
  // shortcut: only the newest 100 are shown, add pages when the book gets that long
  const { results } = await env.DB.prepare('SELECT id, user_id, login, body, created_at FROM entries WHERE body IS NOT NULL ORDER BY id DESC LIMIT 100').all()
  return json({
    me: user && { id: user.id, login: user.login },
    canSign: !!env.GITHUB_CLIENT_ID,
    entries: results.map((e) => ({ id: e.id, user: e.user_id, login: e.login, body: e.body, at: e.created_at, canDelete: !!user && (e.user_id === user.id || isOwner(env, user)) })),
  })
}

export async function handle(request, env) {
  const url = new URL(request.url), path = url.pathname.replace('/api/guestbook', ''), { method } = request
  if (method === 'GET' && path === '/login') return login(url, env)
  if (method === 'GET' && path === '/callback') return callback(request, url, env)
  const user = await whoIs(request, env)
  if (method === 'GET' && path === '') return list(env, user)
  // browsers always say where a change comes from; another site must not make one
  if (request.headers.get('Origin') !== url.origin) return fail(403, 'That did not come from this site.')
  if (method === 'POST' && path === '/logout') return json({ ok: true }, 200, { 'Set-Cookie': cookie(url, 'gb', '', 0) })
  if (!user) return fail(401, 'Please sign in first.')
  if (method === 'POST' && path === '') return sign(request, env, user)
  if (method === 'DELETE' && /^\/\d+$/.test(path)) return remove(Number(path.slice(1)), env, user)
  return fail(404, 'Nothing here.')
}
