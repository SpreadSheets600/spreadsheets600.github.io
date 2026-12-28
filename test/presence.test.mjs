import assert from 'node:assert/strict'
import { freshSong, live } from '../src/lib/presence.js'

const made = '2026-01-01T00:00:00Z', t = Date.parse(made)
const song = { playing: true, title: 'a', progress: 60000, duration: 200000 }
assert.equal(freshSong(song, made, t + 10000).start, t - 60000)
assert.deepEqual(freshSong(song, made, t + 140001), { playing: false, lastPlayed: song })
assert.equal(freshSong(undefined, made), undefined)

const idle = live({ discord_status: 'idle', activities: [{ type: 4, state: 'zzz' }, { type: 2, name: 'Spotify' }], spotify: null })
assert.deepEqual(idle, { presence: { status: 'idle', custom: { text: 'zzz' }, activity: null }, song: null })

const code = { type: 0, name: 'Visual Studio Code', application_id: '12', details: 'Editing a.py', assets: { large_image: '34' }, timestamps: { start: 5 } }
const on = live({ discord_status: 'online', activities: [code], spotify: { song: 'b', artist: 'x; y', album: 'c', album_art_url: 'u', track_id: 'id', timestamps: { start: 1000, end: 4000 } } })
assert.equal(on.presence.activity.image, 'https://cdn.discordapp.com/app-assets/12/34.png?size=256')
assert.equal(on.presence.activity.since, 5)
assert.equal(on.song.artists, 'x, y')
assert.equal(on.song.duration, 3000)
assert.equal(live({ discord_status: 'online', activities: [{ type: 0, name: 'x', assets: { large_image: 'mp:external/k/https/p.png' } }] }).presence.activity.image, 'https://media.discordapp.net/external/k/https/p.png?width=192&height=192')
