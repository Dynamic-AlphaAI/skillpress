import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/BookParts";
import { CopyButton } from "@/components/CopyButton";
import { BookList, DocumentPage, documentStyles as s } from "@/components/DocumentPage";
import { categoryById } from "@/lib/categories";
import { formatBytes, installMethods } from "@/lib/install";
import { getLibrary, readCatalog, readEdition } from "@/lib/library";
import { platformLabel } from "@/lib/platforms";
import { byRank, isTopicPage, readerHref, skillHref, snippet, topicHref } from "@/lib/site";

export function generateStaticParams() {
  return readCatalog().books.map(({ id }) => ({ id }));
}

const findBook = (id: string) => getLibrary().books.find((b) => b.id === id);

export async function generateMetadata({ params }: PageProps<"/skills/[id]">): Promise<Metadata> {
  const book = findBook((await params).id);
  if (!book) return {};
  const title = `${book.design.title}: the ${book.skillName} skill by ${book.source.author}`;
  const description = snippet(book.description || book.design.subtitle);
  return {
    title,
    description,
    alternates: { canonical: skillHref(book.id) },
    openGraph: { type: "article", title, description, url: skillHref(book.id) },
  };
}

export default async function SkillPage({ params }: PageProps<"/skills/[id]">) {
  const library = getLibrary();
  const book = findBook((await params).id);
  if (!book) notFound();
  const html = readEdition(book.id) ?? "";
  const d = book.design;
  const topic = categoryById(book.category);
  const sameTopic = library.books.filter((b) => b.category === book.category && b.id !== book.id).sort(byRank).slice(0, 8);
  const sameAuthor = library.books
    .filter((b) => b.source.authorId === book.source.authorId && b.id !== book.id && !sameTopic.includes(b))
    .sort(byRank)
    .slice(0, 6);

  const stats: [string, string][] = [
    ["Rank", `No. ${book.rank} of ${library.books.length}`],
    ["Installs", book.installs !== null ? book.installs.toLocaleString("en-US") : "Not listed yet"],
    ...(book.source.primaryPlatform ? [["Built for", platformLabel(book.source.primaryPlatform)] as [string, string]] : []),
    ...(book.platforms.length ? [["Runs in", book.platforms.map(platformLabel).join(", ")] as [string, string]] : []),
    ["Length", `${book.words.toLocaleString("en-US")} words · ${book.readingMinutes} min`],
    ["Files", String(book.download.files)],
    ["License", book.license],
  ];

  return (
    <DocumentPage
      crumbs={[
        { name: "Index", href: "/skills" },
        ...(topic && isTopicPage(topic.id) ? [{ name: topic.label, href: topicHref(topic.id) }] : []),
        { name: d.title, href: skillHref(book.id) },
      ]}
    >
      <section className={s.hero}>
        <div className={s.cover}>
          <Cover book={book} />
        </div>
        <div>
          <p className={s.kicker}>
            No. {String(book.rank).padStart(2, "0")} · <span className={s.mono}>{book.skillName}</span>
          </p>
          <h1 className={s.headline}>{d.title}</h1>
          <p className={s.subtitle}>{d.subtitle}</p>
          <p className={s.author}>{book.source.author}</p>
          <div className={s.actions}>
            <a className={s.button} href={readerHref(book.id)}>Read it as a book</a>
            <a className={s.buttonQuiet} href="#get">Get this skill</a>
            <a className={s.buttonQuiet} href={book.sourceUrl} target="_blank" rel="noopener noreferrer">Source ↗</a>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <h2>When to use it</h2>
        <p>{book.description}</p>
      </section>

      <dl className={s.stats}>
        {stats.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <section className={s.section} id="get">
        <h2>Get this skill</h2>
        <p className={s.downloads}>
          <a className={s.more} href={book.download.zip} download>Download the skill folder (.zip, {formatBytes(book.download.bytes)}) ↓</a>
          {" · "}
          <a className={s.more} href={book.download.skillMd} download>SKILL.md only ↓</a>
        </p>
        {installMethods(book).map((m) => (
          <div key={m.id} className={s.method}>
            <h3>{m.label}</h3>
            <p>{m.note}</p>
            {m.copy && (
              <div className={s.copy} data-copy="">
                <div className={s.copyHead}>
                  <span>{m.kind ?? "Copy"}</span>
                  <CopyButton text={m.copy} className={s.copyButton} />
                </div>
                <pre>{m.copy}</pre>
              </div>
            )}
            {m.steps && (
              <ol>
                {m.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
            )}
            {m.link && (
              <a className={s.more} href={m.link.href} download={m.link.download}
                target={m.link.download ? undefined : "_blank"} rel="noopener noreferrer">
                {m.link.label} {m.link.download ? "↓" : "↗"}
              </a>
            )}
          </div>
        ))}
      </section>

      {book.headings.length > 1 && (
        <section className={s.section}>
          <h2>Contents</h2>
          <ol className={s.toc}>
            {book.headings.map((h) => (
              <li key={h.id} className={h.level === 1 ? s.part : undefined}>
                <a href={`#${h.id}`}>{h.text}</a>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className={s.section}>
        <article className={s.prose}>
          <h2>The skill, in full</h2>
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </section>

      {sameTopic.length > 0 && topic && (
        <section className={s.section}>
          <h2>More in {topic.label}</h2>
          <BookList books={sameTopic} />
          {isTopicPage(topic.id) && (
            <Link className={s.more} href={topicHref(topic.id)}>All {topic.label} skills →</Link>
          )}
        </section>
      )}

      {sameAuthor.length > 0 && (
        <section className={s.section}>
          <h2>More from {book.source.author}</h2>
          <BookList books={sameAuthor} />
        </section>
      )}

      <p className={s.fine}>
        From <a href={book.source.url} target="_blank" rel="noopener noreferrer">{book.source.repo}</a> at{" "}
        <span className={s.mono}>{book.source.commit.slice(0, 7)}</span>, {book.license}. Install counts from{" "}
        <a href={library.ranking.source} target="_blank" rel="noopener noreferrer">skills.sh</a>.
      </p>
    </DocumentPage>
  );
}
