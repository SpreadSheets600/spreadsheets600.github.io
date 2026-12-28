import sharp from "sharp";

const text = (node) => node.value ?? (node.children ?? []).map(text).join("");

// Posts start at h2, pictures open in the viewer, and each post learns its reading time and first lines.
export const prose = () => async (tree, file) => {
	const front = file.data.astro.frontmatter;
	const visit = async (node) => {
		for (const [i, child] of (node.children ?? []).entries()) {
			await visit(child);
			if (/^h[1-6]$/.test(child.tagName)) child.tagName = `h${Math.min(Math.max(child.tagName[1], 2), 4)}`;
			if (child.tagName === "pre") Object.assign(child.properties, { tabIndex: 0, role: "group", ariaLabel: "Code" });
			if (child.tagName === "table") node.children[i] = { type: "element", tagName: "div", properties: { className: ["table"], tabIndex: 0, role: "group", ariaLabel: "Table" }, children: [child] };
			if (child.tagName !== "img") continue;
			const { src, alt } = child.properties;
			// a missing or remote picture only loses its reserved space
			const size = await sharp(`public${decodeURI(src)}`).metadata().catch(() => ({}));
			child.properties = { src, alt: alt || `Picture from ${front.title}`, width: size.width, height: size.height, loading: "lazy" };
			if (node.tagName !== "a") node.children[i] = { type: "element", tagName: "a", properties: { href: src, className: ["zoom"] }, children: [child] };
		}
	};
	await visit(tree);
	front.minutes = Math.max(1, Math.round(text(tree).split(/\s+/).length / 220));
	const lines = tree.children.filter((node) => node.tagName === "p").map(text).join(" ").replace(/\s+/g, " ").trim();
	front.excerpt = lines.length > 220 ? lines.slice(0, 220).replace(/\s\S*$/, "…") : lines;
};
