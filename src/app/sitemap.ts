import type { MetadataRoute } from "next";
import { getLibrary } from "@/lib/library";
import { SITE_URL, skillHref, topicHref, topicsWithBooks } from "@/lib/site";

/** The library, the index, one page per topic and one per skill. Dates come from the content, not the clock. */
export default function sitemap(): MetadataRoute.Sitemap {
  const library = getLibrary();
  const updated = library.ranking.fetchedAt;
  return [
    { url: SITE_URL, lastModified: updated, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/skills`, lastModified: updated, changeFrequency: "daily", priority: 0.9 },
    ...topicsWithBooks(library).map((t) => ({
      url: SITE_URL + topicHref(t.id),
      lastModified: updated,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...library.books.map((b) => ({
      url: SITE_URL + skillHref(b.id),
      lastModified: b.source.commitDate,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
