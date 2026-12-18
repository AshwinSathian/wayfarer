// Which files under docs/ are pages of the site: every Markdown file but those git ignores. A folder the maintainer
// keeps beside the docs and out of the repository (docs/design/, in .git/info/exclude) is private: a local build
// listed its thirty files as pages. Outside a repository (a source download) there is nothing ignored to leave out.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

/** Each doc's path under docs/ without `.md` (`auth`, `benchmark/rivals`). */
export function docFiles(root) {
  const ignored = ignoredUnder(root, "docs");
  return readdirSync(join(root, "docs"), { recursive: true })
    .map((name) => String(name).split("\\").join("/"))
    .filter((name) => name.endsWith(".md") && !ignored.has(`docs/${name}`))
    .map((name) => name.slice(0, -3));
}

function ignoredUnder(root, dir) {
  try {
    const out = execFileSync(
      "git",
      ["-C", root, "ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--", dir],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    return new Set(out.split("\0").filter(Boolean));
  } catch (error) {
    console.warn(
      `docs: git could not say which files it ignores, so every file under ${dir}/ is a page: ${String(error)}`,
    );
    return new Set();
  }
}
