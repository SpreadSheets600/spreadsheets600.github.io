import { defineConfig } from "astro/config";

import cloudflare from "@astrojs/cloudflare";
import { prose } from "./src/lib/prose.mjs";

export default defineConfig({
	site: "https://spreadsheets600.xyz",
	// every page is a file; only src/pages/api runs on the server
	output: "static",
	trailingSlash: "never",
	build: { format: "file" },
	prefetch: { prefetchAll: true, defaultStrategy: "hover" },
	markdown: { syntaxHighlight: false, smartypants: false, rehypePlugins: [prose] },

	adapter: cloudflare({
		imageService: "passthrough",
		platformProxy: {
			enabled: true,
		},
	}),
});
