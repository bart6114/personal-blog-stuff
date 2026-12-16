import { hash } from "node:crypto";
import { glob, readFile, readdir } from "node:fs/promises";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const blogDir = fileURLToPath(new URL("../../content/blog/", import.meta.url));
const mediaDir = fileURLToPath(new URL("../public/media/", import.meta.url));

export async function* readBlogPosts() {
  const files = (await readdir(blogDir)).filter((name) => name.endsWith(".md")).sort();
  for (const filename of files) {
    const source = await readFile(join(blogDir, filename), "utf8");
    const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) throw new Error(`${filename}: missing YAML frontmatter`);
    yield { filename, source, data: parseYaml(match[1]), body: match[2] };
  }
}

// public/ is copied verbatim. The image metadata glob also emits identical
// originals with hashed names in _astro/, even when a post isn't rendered.
export async function* unpublishedMedia(distDir, slugs) {
  const folders = (await readdir(mediaDir)).filter((name) => slugs.has(name));
  if (!folders.length) return;
  for (const name of await readdir(join(distDir, "media"))) {
    if (slugs.has(name)) yield join(distDir, "media", name);
  }

  const fingerprint = async (file) => hash("sha256", await readFile(file));
  const hidden = new Set();
  const shared = new Set();
  const images = "**/*.{jpg,jpeg,png,webp,avif}";
  for await (const file of glob(images, { cwd: mediaDir })) {
    const hashes = slugs.has(file.split(sep)[0]) ? hidden : shared;
    hashes.add(await fingerprint(join(mediaDir, file)));
  }
  // Keep assets that also appear in a published post.
  for (const digest of shared) hidden.delete(digest);
  const assets = join(distDir, "_astro");
  for await (const file of glob(images, { cwd: assets })) {
    const path = join(assets, file);
    if (hidden.has(await fingerprint(path))) yield path;
  }
}
