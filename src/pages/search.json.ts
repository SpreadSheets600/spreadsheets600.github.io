import { me, pages, profiles, projects } from "../data/site";
import { getLinks, getPosts, getPrompts, getRepos } from "../lib/content";

// title, kind, address
export async function GET() {
	const [posts, prompts, links, repos] = await Promise.all([getPosts(), getPrompts(), getLinks(), getRepos()]);
	return Response.json([
		["Home", "Page", "/"],
		...pages.map((page) => [page.name, "Page", page.path]),
		...posts.map((post) => [post.title, "Post", post.url]),
		...prompts.map((prompt) => [prompt.title, "Prompt", prompt.url]),
		...links.map((link) => [link.title, "Link", link.url]),
		...projects.map((project) => [project.name, "Project", project.url]),
		...profiles.filter((profile) => !["AniList", "Email"].includes(profile.name)).map((profile) => [profile.name, "Profile", profile.url]),
		["Download CV", "File", me.cv],
		...repos.filter((repo) => !projects.some((project) => project.repo.toLowerCase() === repo.url.toLowerCase())).map((repo) => [repo.name, "Repo", repo.url]),
	]);
}
