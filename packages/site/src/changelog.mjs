// The changelog page (W2.4 of PLAN-design.md): CHANGELOG.md, one entry a version. The file's head (Keep a
// Changelog's two sentences) is for GitHub and left out. "[Unreleased]" is "Coming in the next release", and is
// left out while it is empty (the day of a release). Each
// version keeps the id GitHub gives its heading, so a link to CHANGELOG.md#260---2026-10-19 still finds it.
import { renderMarkdown } from "./markdown.mjs";

// The IDs the file names its history by: an audit's finding (U-170, F83), a claim (C-007), a step of a plan (P4.7,
// T1.2, W4, S4a, D3.3, D4-i, DQ11, TQ9, BB2, L-6). Not a key (Shift+F10) and not Angular's codes (NG0956).
const ID = String.raw`(?:U-\d{2,3}|C-\d{3}|(?<![+⇧])F\d{2,3}|[PTW]\d+\.\d+|W\d|S\d[a-z]|D\d+\.\d+|D\d+-[a-z]|DQ\d+|TQ\d+|BB\d|L-\d+)`;
/** What a reader of the page must not see; the file keeps it, as history. */
export const INTERNAL_ID = new RegExp(String.raw`\b${ID}\b|PLAN-\w+|plan(?:'s)? row`);
// One part of a parenthesis made of IDs: "U-170", "P4.6 b", "U-079 and U-121 to U-123", "\"C-001\"".
const ID_PART = new RegExp(String.raw`^"?${ID}(?: [a-c])?"?(?:\s+(?:and|to)\s+"?${ID}"?)*$`);
// A parenthesis, with any space before it; a Markdown link inside it is one piece. A bracket is only ever a link's
// (or a pair's) start, so that no text can be read two ways (CodeQL's js/redos).
const PARENS = /\s*\(((?:[^()[\]]|\[[^()[\]]*\](?:\([^()]*\))?)*)\)/g;

/** The file's text without its parentheses of IDs; a pull request's number or other words in one are kept. */
function withoutIds(markdown) {
  return markdown.replace(PARENS, (whole, inner) => {
    const parts = inner.split(/,\s*/);
    const kept = parts.filter((part) => !ID_PART.test(part.trim()));
    if (kept.length === parts.length) return whole;
    return kept.length ? `${/^\s*/.exec(whole)[0]}(${kept.join(", ")})` : "";
  });
}

/** @returns {{ id: string, title: string, date: string | null, summary: string | null, html: string }[]} */
export function changelogOf(markdown) {
  const body = withoutIds(markdown.slice(markdown.search(/^## /m)));
  // One render, so that each heading's id is unique over the page (the second "Added" is `added-1`), split at the
  // versions' headings.
  const parts = renderMarkdown(body, "CHANGELOG.md").split(/^<h2 id="([^"]*)">.*<\/h2>\n/m);
  const sections = body.split(/^(?=## )/m);
  return sections
    .map((section, i) => {
      const heading = /^## \[([^\]]+)\](?: - (\S+))?/.exec(section);
      const version = heading?.[1] ?? "";
      return {
        id: parts[1 + 2 * i],
        title: version === "Unreleased" ? "Coming in the next release" : version,
        date: heading?.[2] ?? null,
        summary: summaryOf(section),
        html: parts[2 + 2 * i],
      };
    })
    .filter((version) => version.html.trim() !== "");
}

/** The first sentence of a version's opening paragraph, as plain text; null when it opens with a list. */
function summaryOf(section) {
  const paragraph = section.split(/\n\s*\n/)[1]?.trim();
  if (!paragraph || /^(#|[-*] |\|)/.test(paragraph)) return null;
  const text = paragraph
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_]/g, "")
    .replace(/\s+/g, " ");
  return /^.+?[.!?]["”)]?(?=\s|$)/.exec(text)?.[0] ?? text;
}
