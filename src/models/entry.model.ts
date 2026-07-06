import { Schema, model, Document } from 'mongoose';
import {
  CONTENT_MAX_LENGTH,
  LINK_LABEL_MAX_LENGTH,
  MOODS,
  NOTES_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../schemas/constants';

export interface ILink {
  label: string;
  url: string;
}

export interface IEntry {
  date: Date;
  title: string;
  mood: (typeof MOODS)[number];
  tags: string[];
  notes: string;
  content: string;
  links: ILink[];
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type EntryDocument = Document & IEntry;

const linkSchema = new Schema<ILink>(
  {
    label: { type: String, required: true, maxlength: LINK_LABEL_MAX_LENGTH, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const entrySchema = new Schema<IEntry>(
  {
    date: { type: Date, required: true },
    title: { type: String, required: true, maxlength: TITLE_MAX_LENGTH, trim: true },
    mood: { type: String, enum: MOODS, default: 'neutral' },
    tags: [{ type: String, trim: true, lowercase: true }],
    notes: { type: String, maxlength: NOTES_MAX_LENGTH, default: '', trim: true },
    content: { type: String, required: true, maxlength: CONTENT_MAX_LENGTH, trim: true },
    links: { type: [linkSchema], default: [] },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

entrySchema.index({ tags: 1 });
entrySchema.index({ deletedAt: 1 });
entrySchema.index(
  { date: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null } },
);

export const Entry = model<IEntry>('Entry', entrySchema);

export function parseDateToUtc(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}
