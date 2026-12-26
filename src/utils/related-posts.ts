import type { CollectionEntry } from "astro:content";

type Post = CollectionEntry<"posts">;

/** Posts of the same series, in reading order. */
export function getSeriesPosts(entry: Post, posts: Post[]): Post[] {
	const name = entry.data.series?.name;
	if (!name) return [];
	return posts
		.filter((post) => post.data.series?.name === name)
		.sort(
			(a, b) => (a.data.series?.order ?? 0) - (b.data.series?.order ?? 0),
		);
}

/** Posts sharing the most tags with `entry`; rare tags count more than common ones. */
export function getRelatedPosts(entry: Post, posts: Post[], limit = 4): Post[] {
	const tagsOf = (post: Post) =>
		new Set(post.data.tags.map((tag) => tag.toLowerCase()));
	const frequency = new Map<string, number>();
	for (const post of posts) {
		for (const tag of tagsOf(post)) {
			frequency.set(tag, (frequency.get(tag) ?? 0) + 1);
		}
	}
	const ownTags = tagsOf(entry);
	const series = entry.data.series?.name;

	return posts
		.filter(
			(post) =>
				post.slug !== entry.slug &&
				!(series && post.data.series?.name === series),
		)
		.map((post) => {
			let score = post.data.category === entry.data.category ? 0.1 : 0;
			for (const tag of tagsOf(post)) {
				if (ownTags.has(tag)) score += 1 / (frequency.get(tag) ?? 1);
			}
			return { post, score };
		})
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score) // stable: newer posts first on a tie
		.slice(0, limit)
		.map(({ post }) => post);
}
