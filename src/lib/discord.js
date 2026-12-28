// posts to the owner's Discord channel; true when it arrived
export const notify = (webhook, embed) => fetch(webhook, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  // no mentions from text a visitor wrote
  body: JSON.stringify({ allowed_mentions: { parse: [] }, embeds: [{ color: 0xffffff, timestamp: new Date().toISOString(), ...embed }] }),
  signal: AbortSignal.timeout(5000),
}).then((r) => r.ok, () => false)
