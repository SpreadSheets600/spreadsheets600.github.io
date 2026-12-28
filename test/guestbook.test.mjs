// npm test: runs the API against an in-memory SQLite with the same schema
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { handle, startSession } from '../src/lib/guestbook.js'

const db = new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'))
const prepare = (sql) => {
  const s = db.prepare(sql)
  let args = []
  return { bind(...a) { args = a; return this }, async run() { return { meta: { changes: Number(s.run(...args).changes) } } }, async all() { return { results: s.all(...args) } } }
}
const env = { DB: { prepare }, OWNER_ID: '1', SESSION_SECRET: 'test', GITHUB_CLIENT_ID: 'app', GITHUB_CLIENT_SECRET: 'hidden', PAGE: '/book' }
const site = 'https://site.test', url = new URL(site)
const call = async (method, path = '', { cookie, body, origin = site } = {}) => {
  const r = await handle(new Request(`${site}/api/guestbook${path}`, { method, headers: { ...(cookie && { Cookie: cookie }), ...(method !== 'GET' && origin && { Origin: origin }) }, body: body && JSON.stringify(body) }), env)
  return { status: r.status, headers: r.headers, data: r.status === 302 ? null : await r.json() }
}
const as = async (id, login) => (await startSession(url, env, { id, login })).split(';')[0]
const owner = await as(1, 'owner'), ann = await as(2, 'ann'), bob = await as(3, 'bob')
const status = async (...a) => (await call(...a)).status

assert.match(await startSession(url, env, { id: 1, login: 'x' }), /HttpOnly; SameSite=Lax; Secure/)
assert.equal(await status('POST', '', { body: { body: 'hi' } }), 401)
assert.equal(await status('POST', '', { cookie: ann, body: { body: 'hi' }, origin: 'https://evil.test' }), 403)
assert.equal(await status('POST', '', { cookie: ann, body: { body: 'hi' }, origin: null }), 403)
for (const body of ['', '   \n ', 'x'.repeat(281), 'see https://spam.test', 5, undefined]) assert.equal(await status('POST', '', { cookie: ann, body: { body } }), 400)

// what reaches Discord
const real = fetch, posts = []
let discord = 204
globalThis.fetch = async (u, { body }) => { posts.push([u, JSON.parse(body)]); return new Response(null, { status: discord }) }
env.DISCORD_WEBHOOK_URL = 'https://discord.test/hook'

// two presses at once: one note
assert.deepEqual((await Promise.all([1, 2].map(() => status('POST', '', { cookie: ann, body: { body: ' hello\n\u202ethere <b>' } })))).sort(), [201, 429])
assert.equal(await status('POST', '', { cookie: bob, body: { body: "'); DROP TABLE entries;--" } }), 201)
let list = (await call('GET', '', { cookie: ann })).data
assert.deepEqual(list.entries.map((e) => [e.login, e.body, e.canDelete]), [['bob', "'); DROP TABLE entries;--", false], ['ann', 'hello there <b>', true]])
assert.equal((await call('GET')).data.me, null)

// without the GitHub keys the notes can still be read
assert.equal((await call('GET')).data.canSign, true)
const { GITHUB_CLIENT_ID, ...unset } = env
assert.equal((await (await handle(new Request(`${site}/api/guestbook`), unset)).json()).canSign, false)

// a cookie with another id in it, or an old one, is nobody
const forged = `gb=${btoa(JSON.stringify({ id: 1, login: 'owner', until: Date.now() + 1e9 }))}.${ann.split('.')[1]}`
assert.equal((await call('GET', '', { cookie: forged })).data.me, null)
const realNow = Date.now
Date.now = () => realNow() + 8 * 86_400_000
assert.equal((await call('GET', '', { cookie: ann })).data.me, null)
Date.now = realNow

// only the author or the owner deletes, and deleting lets the author sign again
const [bobs, anns] = list.entries.map((e) => e.id)
assert.equal(await status('DELETE', `/${bobs}`, { cookie: ann }), 404)
assert.equal(await status('DELETE', `/${bobs}`), 401)
assert.equal(await status('DELETE', `/${anns}`, { cookie: ann }), 200)
assert.equal(await status('DELETE', `/${bobs}`, { cookie: owner }), 200)
assert.deepEqual(posts.map(([u, p]) => [u, p.embeds[0].title, p.embeds[0].description]), [
  ['ann signed the guestbook', 'hello there <b>'],
  ['bob signed the guestbook', "'); DROP TABLE entries;--"],
  ['ann deleted their note', 'hello there <b>'],
  ['owner deleted the note by bob', "'); DROP TABLE entries;--"],
].map((p) => [env.DISCORD_WEBHOOK_URL, ...p]))
assert.deepEqual(posts[0][1].allowed_mentions, { parse: [] })
discord = 500 // the guestbook works without Discord
for (let i = 1; i < 10; i++) {
  assert.equal(await status('POST', '', { cookie: ann, body: { body: 'again' } }), 201)
  assert.equal(await status('POST', '', { cookie: ann, body: { body: 'twice' } }), 429)
  assert.equal(await status('DELETE', `/${(await call('GET')).data.entries[0].id}`, { cookie: ann }), 200)
}
assert.equal(await status('POST', '', { cookie: ann, body: { body: 'flood' } }), 429)
assert.equal((await call('GET')).data.entries.length, 0)
assert.equal(db.prepare('SELECT count(*) n FROM entries WHERE body IS NOT NULL').get().n, 0)

// signing in: the state has to match, and the token never leaves the server
const start = await call('GET', '/login'), state = new URL(start.headers.get('Location')).searchParams.get('state')
globalThis.fetch = async (u) => Response.json(u.includes('access_token') ? { access_token: 'secret-token' } : { id: 7, login: 'new' })
const bad = await call('GET', `/callback?code=c&state=other`, { cookie: `gb_state=${state}` })
assert.equal(bad.headers.get('Set-Cookie'), null)
const good = await call('GET', `/callback?code=c&state=${state}`, { cookie: `gb_state=${state}` })
globalThis.fetch = real
assert.equal(good.headers.get('Location'), '/book')
assert.ok(!good.headers.get('Set-Cookie').includes('secret-token'))
assert.equal((await call('GET', '', { cookie: good.headers.getSetCookie()[0].split(';')[0] })).data.me.login, 'new')
console.log('guestbook: all good')
