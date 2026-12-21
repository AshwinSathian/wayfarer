// A touch screen keeps :hover on what was last tapped until the next tap, so a tapped row or button kept its hover
// fill (burnish, 2026-12-21). Every :hover rule in the app's own stylesheets is inside @media (hover: hover), which a
// touch-only device does not match; Tailwind's hover: variant already is.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import postcss from "postcss";

const root = new URL("../src/", import.meta.url).pathname;

test("every :hover rule is for a pointer that can hover", () => {
  const ungated = [];
  for (const file of readdirSync(root, { recursive: true }).filter((f) => f.endsWith(".css"))) {
    postcss.parse(readFileSync(join(root, file), "utf8")).walkRules((rule) => {
      if (!rule.selector.includes(":hover")) return;
      for (let parent = rule.parent; parent; parent = parent.parent)
        if (parent.type === "atrule" && parent.name === "media" && /\(hover:\s*hover\)/.test(parent.params)) return;
      ungated.push(`${file}: ${rule.selector.replace(/\s+/g, " ")}`);
    });
  }
  assert.deepEqual(ungated, []);
});
