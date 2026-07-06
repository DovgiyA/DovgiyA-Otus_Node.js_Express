import { z } from 'zod';
import {
  CONTENT_MAX_LENGTH,
  LINK_LABEL_MAX_LENGTH,
  MOODS,
  NOTES_MAX_LENGTH,
  SORT_OPTIONS,
  TITLE_MAX_LENGTH,
} from './constants';

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format');

export const objectIdSchema = z
  .string()
  .regex(/^[a-f0-9]{24}$/, 'Invalid entry id');

export const linkSchema = z.object({
  label: z.string().trim().min(1).max(LINK_LABEL_MAX_LENGTH),
  url: z.string().url(),
});

export const moodSchema = z.enum(MOODS);

const tagsSchema = z.array(z.string().trim().min(1).max(50)).default([]);

const linksSchema = z.array(linkSchema).default([]);

export const createEntrySchema = z.object({
  date: dateStringSchema,
  title: z.string().trim().min(1).max(TITLE_MAX_LENGTH),
  mood: moodSchema.default('neutral'),
  tags: tagsSchema,
  notes: z.string().trim().max(NOTES_MAX_LENGTH).default(''),
  content: z.string().trim().min(1).max(CONTENT_MAX_LENGTH),
  links: linksSchema,
});

export const updateEntrySchema = z
  .object({
    date: dateStringSchema.optional(),
    title: z.string().trim().min(1).max(TITLE_MAX_LENGTH).optional(),
    mood: moodSchema.optional(),
    tags: tagsSchema.optional(),
    notes: z.string().trim().max(NOTES_MAX_LENGTH).optional(),
    content: z.string().trim().min(1).max(CONTENT_MAX_LENGTH).optional(),
    links: linksSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const listQuerySchema = z.object({
  tag: z.string().trim().min(1).optional(),
  from: dateStringSchema.optional(),
  to: dateStringSchema.optional(),
  mood: moodSchema.optional(),
  q: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(SORT_OPTIONS).default('-date'),
});

export const entryIdParamsSchema = z.object({
  id: objectIdSchema,
});

export type CreateEntryInput = z.infer<typeof createEntrySchema>;
export type UpdateEntryInput = z.infer<typeof updateEntrySchema>;
export type ListQueryInput = z.infer<typeof listQuerySchema>;
