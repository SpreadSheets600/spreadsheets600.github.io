export const me = {
	cv: "/CV.pdf",
	mail: "sohammaity239@gmail.com",
};

export const quips = ["hi! o/", "probably automating something", "yes, the hair is pixels", "I should be studying"];

// Wallpapers in public/img/wall: accent colour, and which part stays in view on a tall phone screen (percent from the left).
export const walls: Record<string, [accent: string, focus: number]> = {
	17: ["#e58a78", 75], 23: ["#d9a04e", 50], 88: ["#ee8580", 66], 112: ["#e39a63", 44], 119: ["#62b4ec", 66],
	127: ["#dba765", 64], 148: ["#8fb0dc", 51], 157: ["#d9c481", 28], 159: ["#e592b4", 50], 160: ["#e3a5a0", 54],
	165: ["#5bb0f2", 48], 168: ["#8fc4d4", 34], 173: ["#e88a63", 72], 181: ["#8aa6ea", 45], 189: ["#74aef0", 82],
	193: ["#6fbfc4", 40], 196: ["#e9b44c", 80], 200: ["#4cc7bd", 45], 206: ["#86cc9c", 50], 223: ["#93bcc4", 45],
	224: ["#ee7f66", 48], 225: ["#dba08c", 28],
};

// Phosphor icon codes.
export const icons = {
	home: "e2c2", search: "e30c", close: "e4f6", star: "e46a", open: "e5de", code: "e1bc", copy: "e1ca",
	projects: "e24a", blog: "e0a8", connect: "e4d6", guestbook: "e3b4",
	GitHub: "e576", LinkedIn: "e2ee", Twitter: "e4ba", Reddit: "e59c", Instagram: "e2d0", Steam: "ead4", AniList: "e754", Email: "e218",
};
export type Icon = keyof typeof icons;

export const pages: { name: string; path: string; icon: Icon }[] = [
	{ name: "Projects", path: "/projects", icon: "projects" },
	{ name: "Blog", path: "/blog", icon: "blog" },
	{ name: "Connect", path: "/connect", icon: "connect" },
	{ name: "Guestbook", path: "/guestbook", icon: "guestbook" },
];

// `says` is the line in the hover preview of profiles without one of their own. Their numbers are in numbers.json.
export const profiles: { name: Icon; at: string; url: string; color: string; says?: string }[] = [
	{ name: "GitHub", at: "SpreadSheets600", url: "https://github.com/SpreadSheets600", color: "#f0f3f6" },
	{ name: "LinkedIn", at: "SpreadSheets600", url: "https://linkedin.com/in/SpreadSheets600", color: "#0a66c2", says: "B.Tech at Bengal Institute of Technology and BS in Data Science at IIT Madras." },
	{ name: "Twitter", at: "SheetsSpread600", url: "https://twitter.com/SheetsSpread600", color: "#1d9bf0", says: "Probably automating something." },
	{ name: "Reddit", at: "Top_Pension7146", url: "https://reddit.com/user/Top_Pension7146/", color: "#ff5a1f", says: "I should be studying." },
	{ name: "Instagram", at: "SpreadSheets600", url: "https://instagram.com/SpreadSheets600/", color: "#d62976", says: "Yes, the hair is pixels." },
	{ name: "Steam", at: "SpreadSheeets", url: "https://steamcommunity.com/id/SpreadSheeets/", color: "#1f4f7a" },
	{ name: "AniList", at: "SpreadSheeets", url: "https://anilist.co/user/SpreadSheeets", color: "#02a9ff" },
	{ name: "Email", at: me.mail, url: `mailto:${me.mail}`, color: "var(--a)" },
];

// The first six also show on the home page, with the short line. `still` keeps the picture, for sites that refuse to be embedded.
export const projects = [
	{
		name: "Novatra", img: "/uploads/project-screenshot-5.webp", still: true,
		short: "Quizzes, past papers and explanations for exam prep.",
		text: "Topic-wise quizzes, past papers, analytics and explanations for NSE, JEE, NEET and other exams.",
		url: "https://novatra.in", repo: "https://github.com/novatrax",
	},
	{
		name: "MindCache", img: "/uploads/mindcache-site.webp",
		short: "Search everything you saved, by meaning or by keyword.",
		text: "Search saved pages, video transcripts, notes and local files by meaning or keyword. The index is built on your computer.",
		url: "https://mindcache-landing.spreadsheets600.workers.dev/", repo: "https://github.com/SpreadSheets600/mindcache",
	},
	{
		name: "Tincan", img: "/uploads/tincan-landing.webp", still: true,
		short: "Files, chat, calls and screens, straight to a friend.",
		text: "Files, chat, calls and shared screens, straight from your device to a friend's with nobody holding them in between. Written in Rust, for Windows, Linux, macOS and Android.",
		url: "https://tincan.spreadsheets600.workers.dev/", repo: "https://github.com/SpreadSheets600/Tincan",
	},
	{
		name: "Komado", img: "/uploads/komado-landing.webp", still: true,
		short: "Anime, manga and novels in one app, with watch parties.",
		text: "Anime, manga and novels in one app for Windows, Linux, macOS and Android, written in Rust. Friends join with a code to watch the same moment or turn the same page.",
		url: "https://komado.spreadsheets600.workers.dev/", repo: "https://github.com/SpreadSheets600/Komado",
	},
	{
		name: "Typeahead", img: "/uploads/typeahead-site.webp",
		short: "Fixes your typos in any program as you finish each word.",
		text: "A small Windows tray app that fixes typos, capitals and common grammar slips in any program as you finish each word. A 4 MB model runs on your computer and nothing leaves it.",
		url: "https://typeahead-landing.spreadsheets600.workers.dev/", repo: "https://github.com/SpreadSheets600/Typeahead",
	},
	{
		name: "TidyTabs", img: "/uploads/tidytabs-site.webp",
		short: "Groups your open tabs by topic. You check it, then apply.",
		text: "Groups your open tabs by topic, lets you review the groups, and applies them in one click. The model can run in the browser, on your computer or through OpenRouter.",
		url: "https://tidytabs-landing.spreadsheets600.workers.dev/", repo: "https://github.com/SpreadSheets600/TidyTabs",
	},
	{
		name: "MarkBase", img: "/uploads/markbase-site.webp",
		short: "Your bookmarks, notes and reading history, on your own server.",
		text: "Private sync for bookmarks, notes and reading history. One Cloudflare Worker keeps a Chrome and Firefox extension, a dashboard and an Android app in step.",
		url: "https://markbase-landing.spreadsheets600.workers.dev/", repo: "https://github.com/SpreadSheets600/MarkBase",
	},
	{
		name: "Markdown Archive Engine", img: "/uploads/markdown-archive-engine-site.webp",
		short: "Turns a folder of Markdown into a quiet, fast reading site.",
		text: "Turns a folder of Markdown into a quiet, fast reading site on GitHub Pages, with search, code highlighting and Mermaid diagrams.",
		url: "https://markdown-archive-engine-landing.spreadsheets600.workers.dev/", repo: "https://github.com/SpreadSheets600/Markdown-Archive-Engine",
	},
];
export type Project = (typeof projects)[number];

// `span` is how many of the row's columns a group takes; `file` is the icon in public/skills when it is not the lowercase name.
export const skills: { group: string; span: number; items: { name: string; file?: string }[] }[] = [
	{ group: "Languages", span: 2, items: [{ name: "Python" }, { name: "JavaScript" }, { name: "Bash" }, { name: "C" }, { name: "Java" }, { name: "HTML" }, { name: "CSS" }] },
	{ group: "Tools", span: 2, items: [{ name: "Linux" }, { name: "VS Code", file: "vscode" }, { name: "Sublime" }, { name: "Replit" }, { name: "Notion" }, { name: "GitHub" }, { name: "Discord" }] },
	{ group: "Tech", span: 2, items: [{ name: "Django" }, { name: "Flask" }, { name: "Vue" }, { name: "Astro" }, { name: "Node.js", file: "nodejs" }, { name: "Tailwind" }, { name: "PyTorch" }, { name: "TensorFlow" }, { name: "OpenCV" }, { name: "Scikit Learn", file: "sklearn" }] },
	{ group: "Databases", span: 1, items: [{ name: "SQLite" }, { name: "PostgreSQL", file: "postgres" }, { name: "MySQL" }, { name: "MongoDB", file: "mongo" }] },
	{ group: "Design", span: 1, items: [{ name: "Figma" }, { name: "Illustrator" }, { name: "XD" }] },
];

export const clubs = [
	{ name: "<hack-IT-on/>", place: "Official Coding Club of BIT", role: "General Secretary", logo: "/img/hack-it-on-mark.png", url: "https://hackiton.vercel.app" },
	{ name: "GDG On Campus", place: "Bengal Institute of Technology", role: "Organizer", logo: "/img/gdg-mark.png", url: "https://gdg.community.dev/gdg-on-campus-bengal-institute-of-technology-kolkata-india/" },
];

export const study = [
	{ name: "IIT Madras", course: "BS in Data Science" },
	{ name: "Bengal Institute of Technology", course: "B.Tech in Computer Science" },
];

// Connect shows three of these at random. `id` is the end of the Spotify link, `img` the cover in public/img/playlist (208 px webp).
export const playlists = [
	{ name: "Coding Hard", img: "coding-hard", id: "5Pu9K7373G8kQrmahW1BqD" },
	{ name: "Anime Vibes", img: "anime-vibes", id: "1E6DtHE7WtltFFNKYNTbvs" },
	{ name: "Lo-Fi Vibes", img: "lo-fi-vibes", id: "0czTNHIiwozrVqINE6iSSa" },
	{ name: "Morningy", img: "morningy", id: "6ubGLa1Y9bbPspJDNo2CIR" },
	{ name: "Sad Songs", img: "sad-songs", id: "0asEhpTVTN39bVJZ9DE50n" },
	{ name: "Study Vibes", img: "study-vibes", id: "1SFu2TrODleauORe3TdSAv" },
	{ name: "The Vibes", img: "the-vibes", id: "7nOAT7s0YGtMwIDpmEW8hv" },
	{ name: "Love You, Ramen", img: "love-you-ramen", id: "1AVTpEGVKvs3U6JLK6xDQD" },
	{ name: "Closest To My Heart", img: "closest-to-my-heart", id: "1wEWEnz3yfrA3645EHkyB3" },
];
