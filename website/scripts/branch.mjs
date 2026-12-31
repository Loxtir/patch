// Where a branch's website goes. `node scripts/branch.mjs <branch>` says it for GitHub Actions.
import { pathToFileURL } from "node:url"

export const HOST = "patch.smr.gg"

/** The longest that a part of a host name may be is 63, and "-patch" is 6 of them. */
const LONGEST = 63 - "-patch".length

const plain = (text) => text.replace(/^-+|-+$/g, "")

/** `feature/New_Thing` is `feature-new-thing`. The same branch always has the same alias. */
export function alias(branch) {
  return plain(plain(branch.toLowerCase().replace(/[^a-z0-9]+/g, "-")).slice(0, LONGEST)) || "branch"
}

export const hostOf = (branch) => (branch === "main" ? HOST : `${alias(branch)}-${HOST}`)

/** What SST keeps it under. No branch can be named so that it takes the place of the real site. */
export const stageOf = (branch) => (branch === "main" ? "production" : `branch-${alias(branch)}`)

/** The release.smr.gg channel for a branch: `stable` on main, `beta` on preview, `preview-<slug>` otherwise. */
export const channelOf = (branch) =>
  branch === "main"
    ? "stable"
    : branch === "preview"
      ? "beta"
      : `preview-${plain(branch.replace(/[^A-Za-z0-9]+/g, "-")).toLowerCase()}`

/** Legacy GitHub preview release tag, kept so `remove` can clean up pre-migration releases. */
export const releaseOf = (branch) => (branch === "main" || branch === "preview" ? "" : `preview-${alias(branch)}`)

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const branch = process.argv[2]
  if (!branch) {
    console.error("Which branch?")
    process.exit(1)
  }
  console.log(`host=${hostOf(branch)}\nstage=${stageOf(branch)}\nchannel=${channelOf(branch)}\nrelease=${releaseOf(branch)}`)
}
