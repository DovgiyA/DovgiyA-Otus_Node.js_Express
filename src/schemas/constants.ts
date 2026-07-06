export const TITLE_MAX_LENGTH = 120;
export const NOTES_MAX_LENGTH = 500;
export const CONTENT_MAX_LENGTH = 20000;
export const LINK_LABEL_MAX_LENGTH = 100;

export const MOODS = ['good', 'neutral', 'bad'] as const;
export type Mood = (typeof MOODS)[number];

export const SORT_OPTIONS = ['date', '-date', 'createdAt', '-createdAt'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
