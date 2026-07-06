import { Entry, formatDateOnly } from '../models/entry.model';

interface TagStat {
  tag: string;
  count: number;
}

interface DateStat {
  date: string;
  count: number;
}

interface StreakResult {
  current: number;
  longest: number;
}

function computeStreak(dates: string[]): StreakResult {
  if (dates.length === 0) {
    return { current: 0, longest: 0 };
  }

  const uniqueSorted = [...new Set(dates)].sort();
  let longest = 1;
  let run = 1;

  for (let i = 1; i < uniqueSorted.length; i++) {
    const prev = new Date(uniqueSorted[i - 1] + 'T00:00:00.000Z');
    const curr = new Date(uniqueSorted[i] + 'T00:00:00.000Z');
    const diffDays = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 1;
    }
  }

  const today = new Date();
  const todayStr = formatDateOnly(
    new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())),
  );

  let current = 0;
  if (uniqueSorted.includes(todayStr)) {
    current = 1;
    let cursor = new Date(todayStr + 'T00:00:00.000Z');
    while (true) {
      cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
      const cursorStr = formatDateOnly(cursor);
      if (uniqueSorted.includes(cursorStr)) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return { current, longest };
}

export async function getStats() {
  const notDeleted = { deletedAt: null };

  const [byTagsRaw, byDatesRaw, dateDocs] = await Promise.all([
    Entry.aggregate<{ _id: string; count: number }>([
      { $match: notDeleted },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Entry.aggregate<{ _id: string; count: number }>([
      { $match: notDeleted },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'UTC' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]),
    Entry.find(notDeleted).select('date').lean(),
  ]);

  const byTags: TagStat[] = byTagsRaw.map((item) => ({
    tag: item._id,
    count: item.count,
  }));

  const byDates: DateStat[] = byDatesRaw.map((item) => ({
    date: item._id,
    count: item.count,
  }));

  const dateStrings = dateDocs.map((doc) => formatDateOnly(doc.date));
  const streak = computeStreak(dateStrings);

  return { byTags, byDates, streak };
}
