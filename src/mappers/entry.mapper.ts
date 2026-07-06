import { EntryDocument, formatDateOnly } from '../models/entry.model';

export interface EntryDto {
  id: string;
  date: string;
  title: string;
  mood: string;
  tags: string[];
  notes: string;
  content: string;
  links: { label: string; url: string }[];
  createdAt: string;
  updatedAt: string;
}

export function toEntryDto(doc: EntryDocument): EntryDto {
  return {
    id: doc._id.toString(),
    date: formatDateOnly(doc.date),
    title: doc.title,
    mood: doc.mood,
    tags: doc.tags,
    notes: doc.notes,
    content: doc.content,
    links: doc.links.map((link) => ({ label: link.label, url: link.url })),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
