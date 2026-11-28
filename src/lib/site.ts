import { categories, type Topic } from "./categories";
import type { Book, Library } from "./types";

export const SITE_URL = "https://skillpress.xyz";

/** Indexable addresses: one page per skill and per topic, beside the interactive library at "/". */
export const skillHref = (id: string) => `/skills/${id}`;
export const topicHref = (topic: string) => `/topics/${topic}`;

/** Opens the book in the library's reader, the same address the shelf writes. */
export const readerHref = (id: string) => `/?book=${encodeURIComponent(id)}&view=shelf&read=`;

/** Topics that get their own page: every filed subject with at least one book. */
export function topicsWithBooks(library: Library) {
  return categories
    .filter((c) => c.id !== "unfiled")
    .map((c) => ({ ...c, books: library.books.filter((b) => b.category === c.id) }))
    .filter((c) => c.books.length > 0);
}

export const isTopicPage = (topic: Topic) => topic !== "unfiled";

/** Cuts at a word boundary so search snippets end cleanly. */
export function snippet(text: string, max = 158) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20))}…`;
}

export const byRank = (a: Book, b: Book) => a.rank - b.rank;
