import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const written = {
	title: z.string(),
	description: z.string().nullish(),
	date: z.coerce.date(),
	draft: z.boolean().nullish(),
	tags: z.array(z.string()).nullish().transform((tags) => tags ?? []),
	cover: z.string().nullish(),
};
const markdown = (name: string) => glob({ pattern: "**/*.md", base: `./src/content/${name}` });

export const collections = {
	blog: defineCollection({ loader: markdown("blog"), schema: z.object({ ...written, quote: z.string().nullish() }) }),
	links: defineCollection({ loader: markdown("links"), schema: z.object({ ...written, url: z.string().url() }) }),
	prompts: defineCollection({ loader: markdown("prompts"), schema: z.object(written) }),
	// written by scripts/sync-repos.mjs every night
	repositories: defineCollection({
		loader: glob({ pattern: "*.yml", base: "./src/content/repositories" }),
		schema: z.object({
			name: z.string(),
			description: z.string().nullish(),
			html_url: z.string(),
			homepage: z.string().nullish(),
			stargazers_count: z.number(),
			pushed_at: z.string(),
		}),
	}),
};
