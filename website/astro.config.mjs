import { defineConfig } from "astro/config"

// The page has its styles in it.
export default defineConfig({
  site: `https://${process.env.SITE_HOST ?? "localhost"}`,
  build: { inlineStylesheets: "always" },
  devToolbar: { enabled: false },
})
