import { useEffect } from "react";

/*
 * Konami code (↑ ↑ ↓ ↓ ← → ← → B A) switches the site to a green terminal theme; Esc leaves.
 * The other easter eggs live where they happen: Buddy's costumes in BuddyCursor, disco in the Footer.
 */

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

export default function EasterEggs() {
  useEffect(() => {
    const html = document.documentElement;

    let at = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        html.classList.remove("konami");
        return;
      }
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      // An extra ↑ keeps the two ↑ already typed, so "↑ ↑ ↑ ↓ ..." still works.
      at = key === KONAMI[at] ? at + 1 : key === "ArrowUp" ? (at === 2 ? 2 : 1) : 0;
      if (at === KONAMI.length) {
        at = 0;
        html.classList.toggle("konami");
      }
    };
    addEventListener("keydown", onKey);

    return () => {
      removeEventListener("keydown", onKey);
      html.classList.remove("konami");
    };
  }, []);

  return null;
}
