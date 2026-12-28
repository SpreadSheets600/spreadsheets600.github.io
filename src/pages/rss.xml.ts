import { profile } from "../data/profile";
import { getLinks, getPosts, getPrompts } from "../lib/content";

const escapeXml = (value: string) => value.replace(/[&<>"']/g, (letter) => `&#${letter.charCodeAt(0)};`);

export async function GET() {
	const posts = (await getPosts()).map((post) => ({ ...post, about: post.excerpt }));
	const rest = [...(await getLinks()), ...(await getPrompts())].map((item) => ({ ...item, about: item.description ?? "" }));
	const items = [...posts, ...rest].sort((a, b) => b.published.getTime() - a.published.getTime()).map((item) => {
		const url = profile.site + item.url;
		return `<item><title>${escapeXml(item.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${item.published.toUTCString()}</pubDate><description>${escapeXml(item.about)}</description></item>`;
	});
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${profile.name}</title><link>${profile.site}/blog</link><description>Posts, prompts and links by ${profile.name}</description>${items.join("")}</channel></rss>`,
	);
}
