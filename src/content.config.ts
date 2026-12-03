import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({
    base: './docs',
    pattern: '**/*.{md,mdx,markdown}',
  }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    section: z.string().optional(),
    order: z.number().int().optional(),
    draft: z.boolean().optional(),
    badge: z.string().optional(),
  }),
});

export const collections = { docs };
