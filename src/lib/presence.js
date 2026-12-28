// The API answer can be 15 minutes old, so a song it calls "playing" may be over by now
export function freshSong(s, generatedAt, now = Date.now()) {
  if (!s?.playing) return s
  const start = Date.parse(generatedAt) - s.progress
  return start + s.duration > now ? { ...s, start } : { playing: false, lastPlayed: s }
}

const KIND = { 0: 'playing', 1: 'streaming', 3: 'watching', 5: 'competing' }
const picture = ({ assets, application_id: app }) => {
  const id = assets?.large_image
  if (id?.startsWith('mp:')) return `https://media.discordapp.net/${id.slice(3)}?width=192&height=192`
  return app && /^\d+$/.test(id) ? `https://cdn.discordapp.com/app-assets/${app}/${id}.png?size=256` : null
}

// what Lanyard says this second, in the shape the API uses
export function live({ discord_status, activities, spotify }) {
  const custom = activities.find((a) => a.type === 4)
  const main = activities.find((a) => a.type in KIND)
  return {
    presence: {
      status: discord_status,
      custom: custom?.state ? { text: custom.state } : null,
      activity: main ? { kind: KIND[main.type], name: main.name, details: main.details, state: main.state, image: picture(main), since: main.timestamps?.start } : null,
    },
    song: spotify?.timestamps?.end ? {
      playing: true, title: spotify.song, artists: spotify.artist.replaceAll(';', ','), album: spotify.album, image: spotify.album_art_url,
      url: `https://open.spotify.com/track/${spotify.track_id}`, start: spotify.timestamps.start, duration: spotify.timestamps.end - spotify.timestamps.start,
    } : null,
  }
}
