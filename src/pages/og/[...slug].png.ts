import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { getSortedPosts } from "@utils/content-utils";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import satori from "satori";
import sharp from "sharp";
import { siteConfig } from "@/config";

export const prerender = true;

export async function getStaticPaths() {
	const posts = await getSortedPosts();
	const products = await getCollection("products", ({ data }) => !data.draft);
	return [
		{
			params: { slug: "default" },
			props: { title: siteConfig.title, label: "minixium.com" },
		},
		...posts.map((post) => ({
			params: { slug: `posts/${post.slug}` },
			props: { title: post.data.title, label: post.data.category || "Blog" },
		})),
		...products.map((product) => ({
			params: { slug: `products/${product.slug}` },
			props: {
				title: product.data.title,
				label: product.data.category || product.data.type,
			},
		})),
	];
}

// Roboto ships as one file per script; satori falls back from one to the next.
const require = createRequire(import.meta.url);
const fonts = ["latin", "latin-ext", "vietnamese"].map((subset) => ({
	name: `Roboto ${subset}`,
	data: readFileSync(
		require.resolve(`@fontsource/roboto/files/roboto-${subset}-700-normal.woff`),
	),
	weight: 700 as const,
	style: "normal" as const,
}));

const div = (style: Record<string, unknown>, children: unknown) => ({
	type: "div",
	props: { style: { display: "flex", ...style }, children },
});

export const GET: APIRoute = async ({ props }) => {
	// The fonts have no emoji glyphs
	const title = props.title
		.normalize("NFC")
		.replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]/gu, "")
		.trim();
	const size = title.length > 90 ? 48 : title.length > 50 ? 58 : 72;

	const svg = await satori(
		div(
			{
				width: "100%",
				height: "100%",
				flexDirection: "column",
				justifyContent: "space-between",
				padding: 72,
				color: "#fff",
				backgroundImage: "linear-gradient(135deg, #0f172a 0%, #1d4f91 100%)",
				fontFamily: fonts.map((font) => font.name).join(", "),
			},
			[
				div({ fontSize: 30, color: "#93c5fd" }, props.label),
				div({ fontSize: size, lineHeight: 1.25 }, title),
				div({ fontSize: 32 }, siteConfig.title),
			],
		) as Parameters<typeof satori>[0],
		{ width: 1200, height: 630, fonts },
	);

	const png = await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
	return new Response(new Uint8Array(png), {
		headers: { "Content-Type": "image/png" },
	});
};
