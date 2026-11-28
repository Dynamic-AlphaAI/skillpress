"use client";
import { useEffect, useRef, useState } from "react";

/** Copies the text of the <pre> beside it; on a refused clipboard, selects it for ⌘C instead. */
export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={className}
      onClick={async (e) => {
        const block = e.currentTarget.closest("[data-copy]");
        let ok = true;
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          ok = false;
          const pre = block?.querySelector("pre");
          if (pre) window.getSelection()?.selectAllChildren(pre);
        }
        setState(ok ? "copied" : "failed");
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setState("idle"), 1800);
      }}
    >
      {state === "copied" ? "Copied ✓" : state === "failed" ? "Press ⌘C" : "Copy"}
    </button>
  );
}
