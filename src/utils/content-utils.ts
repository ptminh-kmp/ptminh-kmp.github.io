import { type CollectionEntry, getCollection } from "astro:content";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getCategoryUrl } from "@utils/url-utils";

export function getPostLang(post: any): string {
    if (post.data.lang) return post.data.lang;
    const firstSegment = post.id.split('/')[0];
    if (firstSegment === 'en' || firstSegment === 'vi') return firstSegment;
    return 'vi';
}

// Vietnam is UTC+7: a post goes live once its `published` date has begun there.
const SITE_UTC_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Production builds leave out drafts and posts dated in the future. */
function isPublished(data: CollectionEntry<"posts">["data"]): boolean {
	if (!import.meta.env.PROD) return true;
	if (data.draft) return false;
	return data.published.getTime() - SITE_UTC_OFFSET_MS <= Date.now();
}

// // Retrieve posts and sort them by publication date
async function getRawSortedPosts(lang?: string) {
	const allBlogPosts = await getCollection("posts", ({ data, id }) => {
		if (!isPublished(data)) return false;
        if (lang) {
            return getPostLang({ data, id }) === lang;
        }
        return true;
	});

	const sorted = allBlogPosts.sort((a, b) => {
		const dateA = new Date(a.data.published);
		const dateB = new Date(b.data.published);
		return dateA > dateB ? -1 : 1;
	});
	return sorted;
}

export async function getSortedPosts(lang?: string) {
	const sorted = await getRawSortedPosts(lang);

	for (let i = 1; i < sorted.length; i++) {
		sorted[i].data.nextSlug = sorted[i - 1].slug;
		sorted[i].data.nextTitle = sorted[i - 1].data.title;
	}
	for (let i = 0; i < sorted.length - 1; i++) {
		sorted[i].data.prevSlug = sorted[i + 1].slug;
		sorted[i].data.prevTitle = sorted[i + 1].data.title;
	}

	return sorted;
}
export type PostForList = {
	slug: string;
	data: CollectionEntry<"posts">["data"];
};
export async function getSortedPostsList(lang?: string): Promise<PostForList[]> {
	const sortedFullPosts = await getRawSortedPosts(lang);

	// delete post.body
	const sortedPostsList = sortedFullPosts.map((post) => ({
		slug: post.slug,
		data: post.data,
	}));

	return sortedPostsList;
}
export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(lang?: string): Promise<Tag[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data, id }) => {
		if (!isPublished(data)) return false;
        if (lang) {
            return getPostLang({ data, id }) === lang;
        }
        return true;
	});

	const countMap: { [key: string]: number } = {};
	allBlogPosts.forEach((post) => {
		post.data.tags.forEach((tag: string) => {
			if (!countMap[tag]) countMap[tag] = 0;
			countMap[tag]++
		});
	});

	// sort tags
	const keys: string[] = Object.keys(countMap).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	return keys.map((key) => ({ name: key, count: countMap[key] }));
}

export type Category = {
	name: string;
	count: number;
	url: string;
};

export async function getCategoryList(lang?: string): Promise<Category[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data, id }) => {
		if (!isPublished(data)) return false;
        if (lang) {
            return getPostLang({ data, id }) === lang;
        }
        return true;
	});
	const count: { [key: string]: number } = {};
	allBlogPosts.map((post) => {
		if (!post.data.category) {
			const ucKey = i18n(I18nKey.uncategorized, lang);
			count[ucKey] = count[ucKey] ? count[ucKey] + 1 : 1;
			return;
		}

		const categoryName =
			typeof post.data.category === "string"
				? post.data.category.trim()
				: String(post.data.category).trim();

		count[categoryName] = count[categoryName] ? count[categoryName] + 1 : 1;
	});

	const lst = Object.keys(count).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	const ret: Category[] = [];
	for (const c of lst) {
		ret.push({
			name: c,
			count: count[c],
			url: getCategoryUrl(c, lang),
		});
	}
	return ret;
}
