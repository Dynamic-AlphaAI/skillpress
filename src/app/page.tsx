import type { Metadata } from "next";
import { Press } from "@/components/Press";
import { loadLibrary } from "@/lib/library";

// Shelf and reader states live in the query string; they all canonicalise to the library itself.
export const metadata: Metadata = {
  title: { absolute: "Skill Press — the most-installed AI agent skills, bound as books" },
  alternates: { canonical: "/" },
  openGraph: { url: "/", title: "Skill Press" },
};

/** Fully static: the library is read at build time and the URL is read in the browser. */
export default function Home() {
  return <Press library={loadLibrary()} />;
}
