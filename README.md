<div align="center">
  <img src="docs/banner.png" alt="SpreadSheets600" width="100%" />
</div>

## spreadsheets600.github.io

My personal site. Projects, blog, a guestbook, and a live connect page that pulls in what I'm up to right now.

## What it shows

- **GitHub & WakaTime:** contributions, top languages and coding time
- **Steam:** recent and most played games, achievements and badges
- **Spotify:** the track currently playing
- **AniList:** anime stats and favourites
- **Discord:** live presence and profile badges

All live data comes from a small API ([`spreadSheets600.api.io`](https://github.com/SpreadSheets600/spreadSheets600.api.io)) and is fetched in the browser, so the pages themselves stay static.

## Writing a post

Open `/admin`, sign in, and press New. Saving commits the post to the branch the site was built from, and the site builds again.

Posts, links and prompts are Markdown files in `src/content`, pictures are in `public/uploads`.

Under Site, `/admin` also edits the friends (`src/data/friends.json`) and the profile numbers no API can read (`src/data/numbers.json`).

- **Sign In with GitHub** needs the secrets `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` on the `sveltia-cms-auth` worker
- **Sign In Using Access Token** works without them: a fine-grained token for this repository only, with Contents set to read and write

## Guestbook

Notes live in a D1 database and visitors sign in with GitHub. The setup steps are in `wrangler.toml`.

## Built with

[Astro](https://astro.build) · TypeScript · Cloudflare Pages

## Running locally

```bash
git clone https://github.com/SpreadSheets600/spreadsheets600.github.io
cd spreadsheets600.github.io
npm install
npm run dev
```

`npm test` checks the guestbook.

Copy `.env.example` to `.env` if you want to run `npm run sync-repos`.
