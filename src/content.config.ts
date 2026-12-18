import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				arxiv: z.string().optional(),
				paperTitle: z.string().optional(),
				authors: z.string().optional(),
				published: z.string().optional(),
				status: z.enum(['draft', 'reviewed']).optional(),
				writer: z.string().optional(),
			}),
		}),
	}),
};
