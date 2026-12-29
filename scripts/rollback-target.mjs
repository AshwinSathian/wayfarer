// Which version a failed deploy goes back to: the one of the deployment just before it.
//   npx wrangler deployments list --json | node scripts/rollback-target.mjs <version id that this run promoted>
// Exits 1, and says what is live, when that version doesn't have all the traffic (any more): somebody else has
// deployed since, and a rollback would take theirs down. Used by deploy.sh and .github/workflows/deploy.yml.
import { readFileSync } from "node:fs";

const ours = process.argv[2];
const [live, before] = JSON.parse(readFileSync(0, "utf8"))
  .sort((a, b) => Date.parse(b.created_on) - Date.parse(a.created_on))
  .map((d) => d.versions.toSorted((a, b) => b.percentage - a.percentage));
const text = (versions) => versions?.map((v) => `${v.version_id}@${v.percentage}%`).join(" ") ?? "nothing";

if (!ours || text(live) !== `${ours}@100%` || !before?.[0]) {
  console.error(
    `Not rolling back: this run promoted ${ours || "nothing"}, live is ${text(live)}, before that ${text(before)}`,
  );
  process.exit(1);
}
console.log(before[0].version_id);
