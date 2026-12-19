import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PRODUCTS } from "../src/config";

const root = resolve(__dirname, "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const doc = new DOMParser().parseFromString(html, "text/html");

describe("index.html quality gates", () => {
  it("has title, meta description, favicon and social metadata", () => {
    expect(doc.title.length).toBeGreaterThan(10);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")?.length).toBeGreaterThan(50);
    expect(doc.querySelector('link[rel="icon"]')).not.toBeNull();
    for (const p of ["og:title", "og:description", "og:image", "og:url"]) {
      expect(doc.querySelector(`meta[property="${p}"]`), p).not.toBeNull();
    }
    expect(doc.querySelector('meta[name="twitter:card"]')).not.toBeNull();
  });

  it("has a single h1 and valid lang", () => {
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(doc.documentElement.lang).toBe("en");
  });

  it("every image has alt text and dimensions", () => {
    doc.querySelectorAll("img").forEach((img) => {
      expect(img.getAttribute("alt")?.length, img.outerHTML).toBeGreaterThan(8);
      expect(img.getAttribute("width")).toBeTruthy();
      expect(img.getAttribute("height")).toBeTruthy();
    });
  });

  it("all local images, icons and manifest exist in /public", () => {
    const refs = [...doc.querySelectorAll("img[src], link[href]")]
      .map((el) => el.getAttribute("src") ?? el.getAttribute("href") ?? "")
      .filter((u) => u.startsWith("/") && !u.startsWith("//"));
    expect(refs.length).toBeGreaterThan(5);
    for (const ref of refs) expect(existsSync(resolve(root, "public", ref.slice(1))), ref).toBe(true);
  });

  it("all in-page anchors point to an existing id", () => {
    const ids = new Set([...doc.querySelectorAll("[id]")].map((e) => e.id));
    doc.querySelectorAll('a[href^="#"]').forEach((a) => {
      const h = a.getAttribute("href")!;
      if (h.length > 1) expect(ids.has(h.slice(1)), h).toBe(true);
    });
  });

  it("ids are unique", () => {
    const all = [...doc.querySelectorAll("[id]")].map((e) => e.id);
    expect(new Set(all).size).toBe(all.length);
  });

  it("showcases all five launch products, each with a WhatsApp pre-book button", () => {
    for (const name of PRODUCTS) {
      expect(doc.querySelector(`[data-wa-product="${name}"]`), name).not.toBeNull();
      expect([...doc.querySelectorAll(".product h3")].some((h) => h.textContent === name), name).toBe(true);
    }
    expect(doc.querySelectorAll(".product")).toHaveLength(5);
    doc.querySelectorAll(".product").forEach((card) => {
      expect(card.querySelector("img")).not.toBeNull();
      expect(card.querySelector(".product-use")).not.toBeNull();
    });
  });

  it("has Pre-book Now, general enquiry and countdown elements", () => {
    expect(doc.querySelector('[data-wa="prebook"]')).not.toBeNull();
    expect(doc.querySelector('[data-wa="general"]')).not.toBeNull();
    for (const u of ["days", "hours", "minutes", "seconds"]) expect(doc.querySelector(`[data-cd="${u}"]`), u).not.toBeNull();
    expect(doc.querySelector("[data-cd-live]")?.textContent).toContain("We're Live!");
  });

  it("does not contain invented claims, prices or certifications", () => {
    const text = (doc.body.textContent ?? "").toLowerCase();
    for (const bad of ["₹", "$", "rs.", "biodegradable", "certified", "dermatolog", "100%", "lab tested", "chemical-free", "non-toxic", "kids", "pets"]) {
      expect(text.includes(bad), `found "${bad}"`).toBe(false);
    }
  });
});
