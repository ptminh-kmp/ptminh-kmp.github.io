import { getCollection } from "astro:content";
import { getSortedPosts } from "./content-utils";

/** Root-relative URL of each language version of the same page. */
export type Alternates = { vi?: string; en?: string };

/**
 * Key shared by the EN and VI versions of an entry. Files are paired by name
 * (`foo` / `foo-vi`, `foo-en` / `foo-vi`); set `translationKey` in the
 * frontmatter when the two file names differ.
 */
function pairKey(slug: string, translationKey?: string): string {
	return translationKey || slug.replace(/-(vi|en)$/, "");
}

export async function getPostAlternates(slug: string): Promise<Alternates> {
	const result: Alternates = {};
	for (const lang of ["vi", "en"] as const) {
		const match = (await getSortedPosts(lang)).find(
			(post) => pairKey(post.slug) === pairKey(slug),
		);
		if (match) result[lang] = `/${lang}/posts/${match.slug}/`;
	}
	return result;
}

export async function getProductAlternates(slug: string): Promise<Alternates> {
	const products = await getCollection("products", ({ data }) => !data.draft);
	const current = products.find((product) => product.slug === slug);
	const key = pairKey(slug, current?.data.translationKey);
	const result: Alternates = {};
	for (const lang of ["vi", "en"] as const) {
		const match = products.find(
			(product) =>
				product.data.lang === lang &&
				pairKey(product.slug, product.data.translationKey) === key,
		);
		if (match) result[lang] = `/${lang}/products/${match.slug}/`;
	}
	return result;
}
