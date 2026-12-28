import type { APIRoute } from "astro";
import sharp from "sharp";
import { getPosts } from "../../lib/content";

export const getStaticPaths = async () => (await getPosts()).map(({ id, cover }) => ({ params: { id }, props: { cover } }));

// the cover as pixel art: 56 by 36 in 14 colours
export const GET: APIRoute = async ({ props }) => {
	const small = await sharp(`public${decodeURI(props.cover)}`).resize(56, 36).modulate({ saturation: 1.15 }).png().toBuffer();
	return new Response(new Uint8Array(await sharp(small).png({ palette: true, colours: 14, dither: 0.6 }).toBuffer()));
};
