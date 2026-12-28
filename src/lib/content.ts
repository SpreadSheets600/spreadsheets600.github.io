import { getCollection, render, type CollectionEntry } from "astro:content";
import { existsSync } from "node:fs";
import { projects, walls } from "../data/site";

const day = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const newest = (a: { data: { date: Date } }, b: { data: { date: Date } }) => b.data.date.getTime() - a.data.date.getTime();
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

// a post without a cover gets a wallpaper, always the same one
const wallpaper = (id: string) => {
	const all = Object.keys(walls);
	return `/img/wall/${all[[...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % all.length]}.webp`;
};

export const getPosts = async () => {
	const entries = (await getCollection("blog", ({ data }) => !data.draft)).sort(newest);
	return Promise.all(entries.map(async (entry) => {
		const { id, data } = entry;
		const { Content, remarkPluginFrontmatter } = await render(entry);
		const { minutes, excerpt } = remarkPluginFrontmatter as { minutes: number; excerpt: string };
		return {
			id, Content, minutes, excerpt,
			title: data.title,
			tags: data.tags,
			published: data.date,
			date: day(data.date),
			url: `/blog/${id}`,
			cover: data.cover || wallpaper(id),
			line: data.quote ? `“${data.quote}”` : firstSentence(data.description || excerpt),
		};
	}));
};
export type Post = Awaited<ReturnType<typeof getPosts>>[number];

const item = (entry: CollectionEntry<"links"> | CollectionEntry<"prompts">) => ({
	entry,
	title: entry.data.title,
	description: entry.data.description,
	cover: entry.data.cover,
	tags: entry.data.tags,
	published: entry.data.date,
	date: day(entry.data.date),
	body: entry.body?.trim() ?? "",
	url: `/${entry.collection}/${entry.id}`,
});
export type Item = ReturnType<typeof item>;
export const getPrompts = async () => (await getCollection("prompts", ({ data }) => !data.draft)).sort(newest).map(item);
export const getLinks = async () =>
	(await getCollection("links", ({ data }) => !data.draft)).sort(newest).map((entry) => ({ ...item(entry), site: entry.data.url, host: new URL(entry.data.url).hostname.replace("www.", "") }));

// these demos answer with an error or a blank page
const DEAD = ["IITM-TDS", "Message-Logger", "PoraHobeBot", "SpreadSheets600", "CleanTube", "smp"];
// these demos refuse to be embedded, or show next to nothing in a small box
const STILL = ["Tincan", "Komado", "Mezzo", "Augmented-Reality", "Dashboard-Designs", "Landing-Page-Designs", "spreadsheets600.api.io"];
export const getRepos = async () =>
	(await getCollection("repositories"))
		.map(({ data }) => {
			const own = projects.find((project) => same(project.repo, data.html_url));
			// the is-a.dev domain is gone, the same pages are on github.io
			const home = data.homepage?.includes("spreadsheets600.is-a.dev") ? `https://spreadsheets600.github.io/${data.name}/` : data.homepage;
			const picture = own?.img ?? `/img/repos/${data.name}.webp`;
			const demo = own?.url ?? (DEAD.includes(data.name) ? undefined : home || undefined);
			return {
				name: data.name,
				description: data.description,
				url: data.html_url,
				stars: data.stargazers_count,
				pushed: data.pushed_at,
				date: day(new Date(data.pushed_at)),
				demo,
				embed: STILL.includes(data.name) ? undefined : demo,
				picture: existsSync(`public${picture}`) ? picture : `https://opengraph.githubassets.com/1/SpreadSheets600/${data.name}`,
			};
		})
		.sort((a, b) => b.pushed.localeCompare(a.pushed));
export const starsOf = (repos: Awaited<ReturnType<typeof getRepos>>, url: string) => repos.find((repo) => same(repo.url, url))?.stars ?? 0;
