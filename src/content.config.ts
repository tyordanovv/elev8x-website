import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// One collection holds every page in every language.
// Pages that are translations of each other share the same `key`.

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    lang: z.enum(['en', 'de', 'bg']),
    key: z.string(),
    type: z.enum(['home', 'hub', 'service', 'role', 'industry', 'case', 'page', 'legal']),
    path: z.string().regex(/^\/(.+\/)?$/, 'path must start and end with "/"'),
    parent: z.string().optional(),
    order: z.number().default(100),

    // SEO
    title: z.string().max(70),
    description: z.string().min(70).max(170),
    noindex: z.boolean().default(false),

    // Labels and cards
    nav: z.string(),
    summary: z.string().optional(),

    // Page head
    eyebrow: z.string().optional(),
    h1: z.string(),
    lead: z.string().optional(),
    badge: z.string().optional(),
    status: z.enum(['live', 'progress', 'own']).optional(),
    results: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
    facts: z.array(z.object({ label: z.string(), value: z.string() })).optional(),

    // Structured blocks
    steps: z.object({ title: z.string(), items: z.array(z.string()) }).optional(),
    // A sequence shown as the scroll-lit timeline (e.g. how an audit runs)
    process: z
      .object({
        title: z.string(),
        text: z.string().optional(),
        steps: z.array(z.object({ time: z.string().optional(), title: z.string(), text: z.string().optional(), bullets: z.array(z.string()).optional() })),
      })
      .optional(),
    // "How it works" diagram (src/components/diagrams) and the numbers around it
    diagram: z.enum(['freight', 'fuel', 'autolensio', 'invoice', 'orders', 'claude-code']).optional(),
    compare: z
      .object({
        title: z.string(),
        before: z.object({ label: z.string(), value: z.string(), minutes: z.number() }),
        after: z.object({ label: z.string(), value: z.string(), minutes: z.number() }),
        delta: z.string(),
      })
      .optional(),
    benefits: z.array(z.object({ title: z.string(), text: z.string() })).max(4).optional(),
    worksWith: z.array(z.string()).optional(),
    // Three or four short steps shown on the page's card, e.g. Request → Checks → Booked
    miniFlow: z.array(z.string()).min(2).max(4).optional(),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
    children: z.array(z.string()).optional(),
    related: z.array(z.string()).optional(),
    caseKey: z.string().optional(),

    published: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),

    // Structured content for the pages with their own layout
    home: z.any().optional(),
    services: z.any().optional(),
    how: z.any().optional(),
  }),
});

export const collections = { pages };
