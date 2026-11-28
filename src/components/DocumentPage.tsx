import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { LibraryIcon } from "./LibraryIcons";
import { SITE_URL, skillHref } from "@/lib/site";
import type { Book } from "@/lib/types";
import s from "./DocumentPage.module.css";

export { s as documentStyles };

type Crumb = { name: string; href: string };

/** Frame for the plain pages search engines index: masthead, breadcrumbs, footer. */
export function DocumentPage({ crumbs, current, children }: { crumbs: Crumb[]; current?: "index"; children: ReactNode }) {
  const trail = [{ name: "Skill Press", href: "/" }, ...crumbs];
  const breadcrumbJson = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE_URL + c.href })),
  };
  return (
    <div className={s.page} data-document="">
      <header className={s.masthead}>
        <Link className={s.brand} href="/">
          <LibraryIcon name="books" size={27} /> Skill Press
        </Link>
        <nav className={s.nav} aria-label="Site">
          <Link href="/">Library</Link>
          <Link href="/skills" aria-current={current === "index" ? "page" : undefined}>Index</Link>
        </nav>
      </header>
      <main className={s.main}>
        {crumbs.length > 0 && (
          <nav className={s.crumbs} aria-label="Breadcrumb">
            <ol>
              {trail.map((c, i) => (
                <li key={c.href}>
                  {i === trail.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href}>{c.name}</Link>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {children}
      </main>
      <footer className={s.footer}>
        <span>Skill Press · the most-installed AI agent skills, typeset as books</span>
        <nav aria-label="Footer">
          <Link href="/">Walk the library</Link>
          <Link href="/skills">Index of all skills</Link>
        </nav>
      </footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJson).replace(/</g, "\\u003c") }} />
    </div>
  );
}

/** One row per book: a swatch of its cover colours, title, author and the start of its description. */
export function BookList({ books, describe = true }: { books: Book[]; describe?: boolean }) {
  return (
    <ul className={s.bookList}>
      {books.map((book) => (
        <li key={book.id}>
          <Link href={skillHref(book.id)}>
            <span className={s.spine} aria-hidden="true"
              style={{ background: `linear-gradient(90deg, ${book.design.accent} 0 14%, ${book.design.bg} 14%)` } as CSSProperties} />
            <span>
              <strong>{book.design.title}</strong>
              <small>
                {book.skillName} · {book.source.author}
                {book.installs !== null ? ` · ${book.installs.toLocaleString("en-US")} installs` : ""}
              </small>
              {describe && book.description && <p>{book.description}</p>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
