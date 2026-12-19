# Portfolio Improvement Plan

Based on a review of the live site (spreadsheets600.xyz, desktop 1280px and mobile 390px) on 2026-12-19.

**Keep:** the dark glass-card style, the anime wallpaper, the pixel-art avatar, the live GitHub/WakaTime stats and the `/connect` live widgets. These are what make the site feel like *you*. The plan builds on them.

---

## Phase 0: Fix what's broken (do first, small)

- [x] **Live `<title>` shows your college email** instead of your name (`Home | SpreadSheets600 | <email>`). Local `src/pages/index.astro` already says "Soham Maity", so redeploy and check that nothing at build time rewrites it.
- [x] **The wallpaper fights the content.** The current wallpaper is a text image ("( ._.) I don't know WHAT the f*** is going on…") that shows through behind the hero name and on every page. It hurts readability, and the swear word sits right behind your name for recruiters.
  - Filter the `/header` wallpaper API to image-only wallpapers, or fall back to the local `/backgrounds/*.webp` set.
  - Strengthen `.background-overlay` (darker, or add a blur) behind the hero.
- [x] **No OG/Twitter image or real description.** The meta description is "Portfolio Of SpreadSheets600", and links shared on Discord/LinkedIn get no preview. Add `og:title`, `og:description`, `og:image` (1200×630, avatar + name on the dark theme) and `twitter:card` in `src/layouts/Layout.astro`.
- [x] **Stats render empty until scrolled.** *Checked: skeletons show while loading and cards fade in on scroll; the blank area was a full-page screenshot artifact, so no change.* WakaTime/GitHub show `0` and blank cards until JS and the reveal observer run (a full-page screenshot showed ~800px of empty space). Server-render the last known numbers from build-time data and count up from those, not from 0.
- [x] **Skill icons have no labels.** Hover/focus shows nothing, and screen readers read empty groups. Add a `title` plus visually hidden text, or a small tooltip, to each icon in `Skills.astro`.

## Phase 1: Identity (biggest impact for the effort)

- [x] **Hero tagline:** replace "Computer Science Major • Tech Enthusiast • Anime Lover • Blogger" with one specific line, e.g. *"I build Discord bots and automations that feel good to use."*
- [x] **"Right now" strip under the name:** reuse the Discord status, Spotify and WakaTime data you already fetch for `/connect`. Example: `● online · coding in Rust · listening to <track>`. No other portfolio has this.
- [x] **Button hierarchy:** keep one primary CTA ("View Projects", solid), one secondary ("Contact"), and move Blog and CV into the navbar or a small text-link row.
- [x] **About Me:** *Facts row is now location + B.Tech (Bengal Institute of Technology) + BS (IIT Madras); hours coded dropped because the WakaTime section already shows it.* add one concrete story or number (first bot, servers/users served, why you build) and a small facts row: `Kolkata · IITM BS · ~1,300 hrs coded · 5,293 contributions this year`.

## Phase 2: Projects that prove something

- [ ] **Featured projects become mini case studies.** *Live previews done: cards embed the homepage when the site allows framing (checked at build time), otherwise show the screenshot. Still needs your real numbers (users, servers, results); not invented.* For the top 3 (e.g. Novatra, Mind Cache, Anilist Wrapped): screenshot/GIF, the problem in one line, the stack, one result (users, stars, what it replaced). Add a `/projects/[slug]` page or an expandable card.
- [x] **Clean the `/projects` grid.** *Archive split removed (it misfiled real repos with no description); all repos sorted by last update, 12 at a time with a Load more button, language chips kept.* 154 repos are shown flat, and many say "No description available" or are coursework (`IITM-*`, `C-*-Programs`, `Budget-Tracker` "Project I Want To Do").
  - Add descriptions on GitHub for the repos worth showing (the sync script picks them up).
  - Hide or group coursework under an "Archive / Coursework" filter.
  - Add filter chips by language/topic. The language bar is already there.
- [x] Fix the topic typo "beginer" on the GitHub repo. *(Budget-Tracker: beginer* → beginner*)*

## Phase 3: Unique touches (pick 1–2, don't do them all)

- [x] **Terminal** *(replaced the bot playground)*: `help`, `whoami`, `projects`, `open <n>`, `stats`, `now`, `anime`, `socials`, `cv`, `contact`, history with ↑/↓. Was: **Bot playground:** a fake Discord channel embed on the home page where a visitor types a command and one of your bots answers (canned responses, no backend). It fits your main skill exactly.
- [x] **Latest blog posts:** *built from `blogs.spreadsheets600.xyz/rss.xml` at build time, `/blog/` posts only (the feed still links the old `.buzz` domain, rewritten).* pull the 3 newest posts from `blogs.spreadsheets600.xyz` (RSS) into a home section instead of only linking out.
- [x] **Command palette (`Ctrl+K`):** jump to sections, copy your email, open socials. Fits a dev audience.
- [x] **Anime touch:** *covered by the terminal's `anime` command (latest AniList entry).* "currently watching" from AniList in the hero strip, or let visitors switch the wallpaper or accent colour.

## Phase 4: Polish

- [x] Respect `prefers-reduced-motion` for count-ups and reveals (check `observeReveals` / `countUp` in `src/lib`).
- [x] Lazy-load below-the-fold widgets *(already true: one shared snapshot request, lazy images)* (`/connect` live cards, GitHub heatmap) so the first load stays fast.
- [x] Contact form: show clear success/error states and add a honeypot field for spam.
- [ ] Run Lighthouse (performance, accessibility, SEO) before and after each phase and note the scores here. *Not run yet.*

---

## Suggested order

1. Phase 0 (one evening)
2. Hero tagline + "right now" strip + button hierarchy
3. Featured case studies + projects cleanup
4. One unique touch (bot playground recommended)
5. Polish
