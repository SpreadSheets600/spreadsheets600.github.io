import type { APIRoute } from "astro";
import { handle } from "../../../lib/guestbook.js";

export const prerender = false;

export const ALL: APIRoute = ({ request, locals }) => {
	const env = locals.runtime.env as Record<string, unknown>;
	if (!env.DB || !env.SESSION_SECRET) return Response.json({ error: "The guestbook is not set up yet." }, { status: 503 });
	return handle(request, env);
};
