import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookList, DocumentPage, documentStyles as s } from "@/components/DocumentPage";
import { getLibrary } from "@/lib/library";
import { byRank, topicHref, topicsWithBooks } from "@/lib/site";

export function generateStaticParams() {
  return topicsWithBooks(getLibrary()).map(({ id }) => ({ topic: id }));
}

const findTopic = (id: string) => topicsWithBooks(getLibrary()).find((t) => t.id === id);

export async function generateMetadata({ params }: PageProps<"/topics/[topic]">): Promise<Metadata> {
  const topic = findTopic((await params).topic);
  if (!topic) return {};
  const top = [...topic.books].sort(byRank).slice(0, 3).map((b) => b.skillName).join(", ");
  const title = `${topic.books.length} ${topic.label} skills for AI agents`;
  const description = `${topic.books.length} ${topic.label} skills for Claude, Codex, Cursor and other agents, ranked by installs — including ${top}. Read each one, then install it.`;
  return {
    title,
    description,
    alternates: { canonical: topicHref(topic.id) },
    openGraph: { title, description, url: topicHref(topic.id) },
  };
}

export default async function TopicPage({ params }: PageProps<"/topics/[topic]">) {
  const topic = findTopic((await params).topic);
  if (!topic) notFound();
  const topics = topicsWithBooks(getLibrary());
  const books = [...topic.books].sort(byRank);
  const authors = new Set(books.map((b) => b.source.author)).size;

  return (
    <DocumentPage crumbs={[{ name: "Index", href: "/skills" }, { name: topic.label, href: topicHref(topic.id) }]}>
      <p className={s.kicker} style={{ marginTop: 26 }}>
        {books.length} {books.length === 1 ? "volume" : "volumes"} · {authors} {authors === 1 ? "publisher" : "publishers"}
      </p>
      <h1 className={s.headline}>{topic.label}</h1>
      <p className={s.lede}>
        The most-installed {topic.label} skills for AI agents, in order of installs. Each one is a SKILL.md you can
        read here in full, then add to Claude Code, Codex, Cursor or another agent.
      </p>
      <ul className={s.topicLinks} aria-label="Other topics">
        {topics.map((t) => (
          <li key={t.id}>
            <Link href={topicHref(t.id)} aria-current={t.id === topic.id ? "page" : undefined}>
              {t.label} <small>{t.books.length}</small>
            </Link>
          </li>
        ))}
      </ul>
      <section className={s.section} style={{ marginTop: 34 }}>
        <BookList books={books} />
      </section>
    </DocumentPage>
  );
}
