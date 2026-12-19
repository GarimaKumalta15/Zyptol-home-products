#!/usr/bin/env node
/**
 * Replaces the __SITE_URL__ placeholder (canonical, Open Graph, JSON-LD, robots, sitemap)
 * with the real public URL.   Usage:  npm run set-url -- https://zyptol-home.netlify.app
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raw = process.argv[2];
if (!raw || !/^https:\/\/[^\s/]+/.test(raw)) {
  console.error("Usage: npm run set-url -- https://your-domain.com   (HTTPS URL, no trailing path)");
  process.exit(1);
}
const url = raw.replace(/\/+$/, "");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
for (const f of ["index.html", "public/robots.txt", "public/sitemap.xml"]) {
  const p = resolve(root, f);
  const before = readFileSync(p, "utf8");
  writeFileSync(p, before.replaceAll("__SITE_URL__", url));
  console.log("updated", f);
}
