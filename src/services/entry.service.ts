import { FilterQuery } from 'mongoose';
import { toEntryDto } from '../mappers/entry.mapper';
import { Entry, IEntry, parseDateToUtc } from '../models/entry.model';
import { CreateEntryInput, ListQueryInput, UpdateEntryInput } from '../schemas/entry.zod';
import { AppError, isDuplicateKeyError } from '../utils/errors';
import { parseSort } from '../utils/pagination';
import { sanitizeLinks, sanitizeMarkdown, sanitizePlain } from '../utils/sanitize';

function notDeletedFilter(): FilterQuery<IEntry> {
  return { deletedAt: null };
}

function sanitizeTags(tags: string[] = []): string[] {
  return tags.map((tag) => sanitizePlain(tag).toLowerCase()).filter(Boolean);
}

function prepareEntryData(data: {
  date?: string;
  title?: string;
  mood?: string;
  tags?: string[];
  notes?: string;
  content?: string;
  links?: { label: string; url: string }[];
}) {
  const prepared: Partial<IEntry> = {};

  if (data.date !== undefined) {
    prepared.date = parseDateToUtc(data.date);
  }
  if (data.title !== undefined) {
    prepared.title = sanitizePlain(data.title);
  }
  if (data.mood !== undefined) {
    prepared.mood = data.mood as IEntry['mood'];
  }
  if (data.tags !== undefined) {
    prepared.tags = sanitizeTags(data.tags);
  }
  if (data.notes !== undefined) {
    prepared.notes = sanitizePlain(data.notes);
  }
  if (data.content !== undefined) {
    prepared.content = sanitizeMarkdown(data.content);
  }
  if (data.links !== undefined) {
    prepared.links = sanitizeLinks(data.links);
  }

  return prepared;
}

async function assertNoDateConflict(date: Date, excludeId?: string): Promise<void> {
  const filter: FilterQuery<IEntry> = {
    ...notDeletedFilter(),
    date,
  };

  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  const existing = await Entry.findOne(filter).lean();
  if (existing) {
    throw new AppError(
      409,
      'An active entry for this date already exists',
      'DUPLICATE_DATE',
    );
  }
}

export async function createEntry(data: CreateEntryInput) {
  const prepared = prepareEntryData(data);

  try {
    await assertNoDateConflict(prepared.date!);
    const entry = await Entry.create(prepared);
    return toEntryDto(entry);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (isDuplicateKeyError(error)) {
      throw new AppError(
        409,
        'An active entry for this date already exists',
        'DUPLICATE_DATE',
      );
    }
    throw error;
  }
}

export async function listEntries(query: ListQueryInput) {
  const filter: FilterQuery<IEntry> = notDeletedFilter();

  if (query.tag) {
    filter.tags = query.tag.toLowerCase();
  }
  if (query.mood) {
    filter.mood = query.mood;
  }
  if (query.from || query.to) {
    filter.date = {};
    if (query.from) {
      filter.date.$gte = parseDateToUtc(query.from);
    }
    if (query.to) {
      filter.date.$lte = parseDateToUtc(query.to);
    }
  }
  if (query.q) {
    const regex = new RegExp(query.q, 'i');
    filter.$or = [{ title: regex }, { notes: regex }, { content: regex }];
  }

  const skip = (query.page - 1) * query.limit;
  const sort = parseSort(query.sort);

  const [items, total] = await Promise.all([
    Entry.find(filter).sort(sort).skip(skip).limit(query.limit),
    Entry.countDocuments(filter),
  ]);

  return {
    items: items.map(toEntryDto),
    page: query.page,
    limit: query.limit,
    total,
  };
}

export async function getEntryById(id: string) {
  const entry = await Entry.findOne({ _id: id, ...notDeletedFilter() });
  if (!entry) {
    throw new AppError(404, 'Entry not found', 'NOT_FOUND');
  }
  return toEntryDto(entry);
}

export async function updateEntry(id: string, data: UpdateEntryInput) {
  const existing = await Entry.findOne({ _id: id, ...notDeletedFilter() });
  if (!existing) {
    throw new AppError(404, 'Entry not found', 'NOT_FOUND');
  }

  const prepared = prepareEntryData(data);

  if (prepared.date) {
    await assertNoDateConflict(prepared.date, id);
  }

  try {
    Object.assign(existing, prepared);
    await existing.save();
    return toEntryDto(existing);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(
        409,
        'An active entry for this date already exists',
        'DUPLICATE_DATE',
      );
    }
    throw error;
  }
}

export async function softDeleteEntry(id: string): Promise<void> {
  const entry = await Entry.findOneAndUpdate(
    { _id: id, ...notDeletedFilter() },
    { deletedAt: new Date() },
    { new: true },
  );

  if (!entry) {
    throw new AppError(404, 'Entry not found', 'NOT_FOUND');
  }
}
