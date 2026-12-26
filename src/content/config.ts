import { defineCollection, z } from "astro:content";

const postsCollection = defineCollection({
	schema: z.object({
		title: z.string(),
		published: z.date(),
		updated: z.date().optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		tags: z.array(z.string()).optional().default([]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),

		series: z.object({ name: z.string(), order: z.number(), total: z.number() }).optional(),

		/* For internal use */
		prevTitle: z.string().default(""),
		prevSlug: z.string().default(""),
		nextTitle: z.string().default(""),
		nextSlug: z.string().default(""),
	}),
});

const productsCollection = defineCollection({
	schema: z.object({
		title: z.string(),
		tagline: z.string().optional().default(""),
		description: z.string(),
		image: z.string(),
		screenshots: z.array(z.string()).optional().default([]),
		platform: z.string(),
		type: z.string(),
		techStack: z.array(z.string()),
		status: z.string().optional(),
		demo: z.string().optional(),
		appStoreUrl: z.string().optional().default(""),
		playStoreUrl: z.string().optional().default(""),
		/* Same value on the EN and VI file when their names differ */
		translationKey: z.string().optional(),
		category: z.string().optional(),
		tags: z.array(z.string()).optional().default([]),
		draft: z.boolean().optional().default(false),
		lang: z.string().optional().default(""),
	}),
});

const appArticlesCollection = defineCollection({
	schema: z.object({
		title: z.string(),
		app: z.string(),
		published: z.date(),
		updated: z.date().optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		tags: z.array(z.string()).optional().default([]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),
		customSlug: z.string().optional(),
	}),
});

export const collections = {
	posts: postsCollection,
	products: productsCollection,
	appArticles: appArticlesCollection,
};