import { z } from 'zod';

export const usernameParamSchema = z
  .string()
  .trim()
  .min(1, 'Username is required')
  .max(40, 'Username is too long')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Username may only contain letters, numbers, hyphens, and underscores');

export const generateRecommendationsSchema = z.object({
  username: usernameParamSchema,
  count: z.number().int().min(5).max(8).optional().default(6),
  focusTopic: z.string().trim().max(60).optional(),
  difficulty: z.enum(['All', 'Easy', 'Medium', 'Hard']).optional().default('All'),
});

export const togglePracticeSchema = z.object({
  practiced: z.boolean(),
});

export const optimizeCodeSchema = z.object({
  problemTitle: z.string().trim().min(2, 'Problem title is required').max(120),
  problemSlug: z.string().trim().max(120).optional(),
  language: z.enum(['cpp', 'python', 'javascript', 'typescript']).default('cpp'),
  code: z.string().trim().min(10, 'Paste at least a short code snippet (10+ characters)').max(20000),
  minimalStyle: z.boolean().optional().default(false),
  constraints: z.string().trim().max(500).optional(),
});

export const createRevisionSchema = z.object({
  username: usernameParamSchema.optional().default('vaibhavvvv7'),
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(1).max(120).optional(),
  url: z.string().trim().max(300).optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional().default('Medium'),
  language: z.enum(['cpp', 'python', 'javascript', 'typescript']).optional().default('cpp'),
  targetPattern: z.string().trim().max(120).optional().default('Core Pattern'),
  topics: z.array(z.string().trim().max(40)).max(8).optional().default([]),
  userCode: z.string().max(20000).optional().default(''),
  optimizedCode: z.string().max(20000).optional().default(''),
  timeComplexity: z.string().max(80).optional().default(''),
  spaceComplexity: z.string().max(80).optional().default(''),
  notes: z.string().max(2000).optional().default(''),
});

export const reviewRevisionSchema = z.object({
  rating: z.enum(['again', 'hard', 'good', 'easy']),
});

export function slugifyTitle(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}
