import { existsSync, readFileSync } from "node:fs"
import { HOST } from "../scripts/branch.mjs"

/** Where this copy of the site is: a preview has its own host. */
export const host = process.env["SITE_HOST"] ?? HOST
if (!/^[a-z0-9.-]+$/.test(host)) throw new Error(`Invalid SITE_HOST: ${host}`)
export const real = host === HOST

/** The release.smr.gg channel that this copy of the site installs from. */
export const channel = process.env["RELEASE_CHANNEL"] || "stable"
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(channel)) throw new Error(`Invalid RELEASE_CHANNEL: ${channel}`)

/** The version that is here to install. website.yml reads it from release.smr.gg before building. */
const file = "public/releases/version.txt"
export const version =
  process.env["RELEASE_VERSION"] || (existsSync(file) ? readFileSync(file, "utf8").trim() : undefined)

/**
 * An installer for this copy of the site. Always keeps `https://patch.smr.gg` as the release host
 * (only `patch.smr.gg/release/*` routes to release.smr.gg), updates the comment examples to this
 * host, and bakes in this branch's channel.
 */
export const installer = (script: string) =>
  new Response(
    script
      .replaceAll(`${HOST}/install.`, `${host}/install.`)
      .replace('channel="stable"', () => `channel="${channel}"`)
      .replace("$channel = 'stable'", () => `$channel = '${channel}'`),
    { headers: { "content-type": "text/plain; charset=utf-8" } },
  )
