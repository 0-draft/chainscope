// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://0-draft.github.io",
  base: "/chainscope",
  // The long version used to live on its own page. It is all one page now.
  redirects: { "/article": "/chainscope/" },
});
