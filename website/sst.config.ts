/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "patch",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: input?.stage === "production",
      home: "cloudflare",
    }
  },
  async run() {
    // scripts/branch.mjs says which, for the workflow. Without one it is at an address of Cloudflare's.
    const host = $app.stage === "production" ? "patch.smr.gg" : process.env["SITE_HOST"]
    const environment: Record<string, string> = {}
    if (host) environment["SITE_HOST"] = host
    if (process.env["RELEASE_CHANNEL"]) environment["RELEASE_CHANNEL"] = process.env["RELEASE_CHANNEL"]
    if (process.env["RELEASE_VERSION"]) environment["RELEASE_VERSION"] = process.env["RELEASE_VERSION"]
    const site = new sst.cloudflare.StaticSiteV2("Website", {
      build: { command: "npm run build", output: "dist" },
      environment,
      domain: host,
      notFound: "404",
    })
    return { url: site.url }
  },
})
