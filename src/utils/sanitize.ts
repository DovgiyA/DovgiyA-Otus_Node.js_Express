import sanitizeHtml from 'sanitize-html';
import { AppError } from './errors';

const MARKDOWN_ALLOWED_TAGS = [
  'p',
  'strong',
  'em',
  'code',
  'pre',
  'a',
  'ul',
  'ol',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
];

const ALLOWED_PROTOCOLS = ['http', 'https'];

export function sanitizePlain(text: string): string {
  return sanitizeHtml(text, { allowedTags: [], allowedAttributes: {} }).trim();
}

export function sanitizeMarkdown(content: string): string {
  return sanitizeHtml(content, {
    allowedTags: MARKDOWN_ALLOWED_TAGS,
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      code: ['class'],
    },
    allowedSchemes: ALLOWED_PROTOCOLS,
  }).trim();
}

export interface LinkInput {
  label: string;
  url: string;
}

export function sanitizeLinks(links: LinkInput[] = []): LinkInput[] {
  return links.map((link) => {
    const label = sanitizePlain(link.label);
    const url = link.url.trim();

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new AppError(400, 'Invalid link URL', 'VALIDATION_ERROR', { url });
    }

    if (!ALLOWED_PROTOCOLS.includes(parsed.protocol.replace(':', ''))) {
      throw new AppError(400, 'Link URL must use http or https', 'VALIDATION_ERROR', { url });
    }

    return { label, url: parsed.toString() };
  });
}
