import { existsSync, readFileSync } from "node:fs"
import { HOST } from "../scripts/branch.mjs"

/** Where this copy of the site is: a preview has its own host. */
export const host = process.env["SITE_HOST"] ?? HOST
export const real = host === HOST

/** The version that is here to install. website.yml puts the release there before it builds. */
const file = "public/releases/version.txt"
export const version = existsSync(file) ? readFileSync(file, "utf8").trim() : undefined

/** An installer that installs from this copy of the site. */
export const installer = (script: string) =>
  new Response(script.replaceAll(HOST, host), { headers: { "content-type": "text/plain; charset=utf-8" } })
