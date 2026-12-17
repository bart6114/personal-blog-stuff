import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import llmsTxt from "@alexcarol/astro-llms-txt";
import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import { readBlogPosts, unpublishedMedia } from "./scripts/blog-posts.mjs";

async function excludeUnpublishedMedia({ dir, pages }) {
  const published = new Set(pages.map(({ pathname }) => pathname.replace(/^\/|\/$/g, "")));
  const unpublished = new Set();
  for await (const { data: { slug } } of readBlogPosts()) {
    if (!published.has(slug)) unpublished.add(slug);
  }
  for await (const path of unpublishedMedia(fileURLToPath(dir), unpublished)) {
    await rm(path, { recursive: true });
  }
}

export default defineConfig({
  site: "https://barts.space",
  devToolbar: { enabled: false },
  srcDir: "./app",
  publicDir: "./public",
  outDir: "./dist",
  trailingSlash: "always",
  image: {
    layout: "constrained",
    breakpoints: [360, 540, 720, 1080, 1440]
  },
  markdown: {
    shikiConfig: { theme: "css-variables" },
    processor: satteri({
      features: {
        gfm: false,
        smartPunctuation: false
      }
    })
  },
  build: {
    format: "directory"
  },
  integrations: [
    {
      name: "dev-annotations",
      hooks: {
        "astro:server:setup": async ({ server }) => {
          const { annotationHandler } = await import("./scripts/codex-annotations.mjs");
          server.middlewares.use("/__dev/annotations", annotationHandler(process.env.CODEX_THREAD_ID));
        }
      }
    },
    { name: "blog-media", hooks: { "astro:build:done": excludeUnpublishedMedia } },
    llmsTxt({
      name: "barts.space",
      excludedPaths: ["404", "blog", "subscribe", "quackalicious"]
    }),
    sitemap({
      filter: (page) => !page.endsWith("/blog/") && !page.endsWith("/subscribe/") && !page.endsWith("/quackalicious/")
    })
  ]
});
