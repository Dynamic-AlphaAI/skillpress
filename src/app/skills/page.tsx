import type { Metadata } from "next";
import Link from "next/link";
import { DocumentPage, documentStyles as s } from "@/components/DocumentPage";
import { getLibrary } from "@/lib/library";
import { byRank, skillHref, topicHref, topicsWithBooks } from "@/lib/site";

export function generateMetadata(): Metadata {
  const { books } = getLibrary();
  const title = `Index of all ${books.length} AI agent skills`;
  const description = `Every skill on the Skill Press shelves — ${books.length} of the most-installed Agent Skills for Claude, Codex, Cursor and more — by topic, with links to read and install each one.`;
  return { title, description, alternates: { canonical: "/skills" }, openGraph: { title, description, url: "/skills" } };
}

export default function SkillIndex() {
  const library = getLibrary();
  const topics = topicsWithBooks(library);
  const filed = new Set(topics.flatMap((t) => t.books.map((b) => b.id)));
  const unfiled = library.books.filter((b) => !filed.has(b.id)).sort(byRank);
  const sections = [
    ...topics.map((t) => ({ id: t.id, label: t.label, books: [...t.books].sort(byRank), href: topicHref(t.id) })),
    ...(unfiled.length ? [{ id: "unfiled", label: "Other skills", books: unfiled, href: null }] : []),
  ];

  return (
    <DocumentPage crumbs={[]} current="index">
      <p className={s.kicker} style={{ marginTop: 26 }}>
        {library.books.length} volumes · {topics.length} topics · {library.authors.length} publishers
      </p>
      <h1 className={s.headline}>The index</h1>
      <p className={s.lede}>
        Every skill in the library, by topic and in order of installs. Open one to read its SKILL.md in full and get the
        install commands, or <Link href="/">walk the library</Link> to browse the shelves as books.
      </p>
      <ul className={s.topicLinks} aria-label="Topics">
        {topics.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`}>{t.label} <small>{t.books.length}</small></a>
          </li>
        ))}
      </ul>
      <div className={s.indexTopics}>
        {sections.map((t) => (
          <section key={t.id} id={t.id} className={s.section}>
            <h2>{t.href ? <Link href={t.href} style={{ color: "inherit", textDecoration: "none" }}>{t.label}</Link> : t.label}</h2>
            <ul className={s.names}>
              {t.books.map((b) => (
                <li key={b.id}>
                  <Link href={skillHref(b.id)}>{b.design.title}</Link>
                  <small>{b.skillName} · {b.source.author}</small>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </DocumentPage>
  );
}
