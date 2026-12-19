import type { APIRoute } from "astro";

export const prerender = false;

const MAX = { name: 100, email: 200, message: 2000 };

const json = (body: object, status: number) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export const POST: APIRoute = async ({ request, locals }) => {
	const webhookUrl = locals.runtime?.env?.DISCORD_WEBHOOK_URL || import.meta.env.DISCORD_WEBHOOK_URL;
	if (!webhookUrl) return json({ error: "Contact is not configured" }, 503);

	const form = await request.formData().catch(() => null);
	if (!form) return json({ error: "Invalid request" }, 400);

	// Honeypot: real visitors never see this field, bots fill it. Pretend success.
	if (form.get("website")) return json({ ok: true }, 200);

	const name = String(form.get("name") ?? "").trim().slice(0, MAX.name) || "Anonymous";
	const email = String(form.get("email") ?? "").trim();
	const message = String(form.get("message") ?? "").trim();

	if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > MAX.email) return json({ error: "Please enter a valid email." }, 400);
	if (!message || message.length > MAX.message) return json({ error: "Please enter a message (max 2000 characters)." }, 400);

	const response = await fetch(webhookUrl, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			// No mentions from visitor-supplied text
			allowed_mentions: { parse: [] },
			embeds: [
				{
					title: "Portfolio Contact",
					color: 0xffffff,
					fields: [
						{ name: "Name", value: name, inline: true },
						{ name: "Email", value: email, inline: true },
						{ name: "Message", value: message },
					],
					timestamp: new Date().toISOString(),
				},
			],
		}),
	});

	return response.ok ? json({ ok: true }, 200) : json({ error: "Could not deliver the message." }, 502);
};
