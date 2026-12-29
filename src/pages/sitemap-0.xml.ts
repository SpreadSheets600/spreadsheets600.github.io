import { profile } from "../data/profile";
import { pages } from "../data/site";
import { getLinks, getPosts, getPrompts } from "../lib/content";

export async function GET() {
	const written = [...(await getPosts()), ...(await getPrompts()), ...(await getLinks())].map((item) => item.url);
	const urls = ["/", ...pages.map((page) => page.path), ...written].map((path) => `<url><loc>${profile.site}${path}</loc></url>`);
	return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`);
}
