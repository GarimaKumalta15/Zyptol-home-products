import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initSlideshow, wrapIndex } from "../src/slideshow";

const root = resolve(__dirname, "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");

describe("wrapIndex", () => {
  it("moves forward and wraps to the start", () => {
    expect(wrapIndex(0, 1, 6)).toBe(1);
    expect(wrapIndex(5, 1, 6)).toBe(0);
  });
  it("moves backward and wraps to the end", () => {
    expect(wrapIndex(0, -1, 6)).toBe(5);
    expect(wrapIndex(3, -1, 6)).toBe(2);
  });
  it("is safe for an empty list", () => {
    expect(wrapIndex(0, 1, 0)).toBe(0);
  });
});

describe("home page slideshow markup", () => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  it("has six slides, the first one active, all images present in /public", () => {
    const slides = [...doc.querySelectorAll("[data-slideshow] .slide")];
    expect(slides).toHaveLength(6);
    expect(slides[0]?.classList.contains("is-active")).toBe(true);
    slides.forEach((s, i) => {
      const img = s.querySelector("img")!;
      expect(img.getAttribute("src")).toBe(`/img/slide-${i + 1}.webp`);
      expect(existsSync(resolve(root, "public", `img/slide-${i + 1}.webp`))).toBe(true);
    });
  });
  it("exposes carousel semantics and accessible controls", () => {
    const show = doc.querySelector("[data-slideshow]")!;
    expect(show.getAttribute("aria-roledescription")).toBe("carousel");
    for (const k of ["prev", "next", "toggle"]) {
      expect(doc.querySelector(`[data-ss="${k}"]`)?.getAttribute("aria-label"), k).toBeTruthy();
    }
  });
});

describe("initSlideshow behaviour", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = new DOMParser().parseFromString(html, "text/html").body.innerHTML;
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const active = (): number => [...document.querySelectorAll(".slide")].findIndex((s) => s.classList.contains("is-active"));

  it("autoplays and loops through every slide", () => {
    initSlideshow(document, { interval: 1000 });
    expect(active()).toBe(0);
    vi.advanceTimersByTime(1000);
    expect(active()).toBe(1);
    vi.advanceTimersByTime(5000);
    expect(active()).toBe(0);
  });

  it("builds one dot per slide and marks the current one", () => {
    initSlideshow(document, { interval: 1000 });
    const dots = document.querySelectorAll(".ss-dot");
    expect(dots).toHaveLength(6);
    expect(dots[0]?.getAttribute("aria-current")).toBe("true");
    (dots[3] as HTMLButtonElement).click();
    expect(active()).toBe(3);
    expect(dots[3]?.getAttribute("aria-current")).toBe("true");
    expect(dots[0]?.hasAttribute("aria-current")).toBe(false);
  });

  it("next / previous wrap around", () => {
    initSlideshow(document, { interval: 1000 });
    (document.querySelector('[data-ss="prev"]') as HTMLButtonElement).click();
    expect(active()).toBe(5);
    (document.querySelector('[data-ss="next"]') as HTMLButtonElement).click();
    expect(active()).toBe(0);
  });

  it("pause stops autoplay and play resumes it", () => {
    initSlideshow(document, { interval: 1000 });
    const toggle = document.querySelector('[data-ss="toggle"]') as HTMLButtonElement;
    toggle.click();
    expect(toggle.getAttribute("aria-label")).toBe("Play slideshow");
    vi.advanceTimersByTime(4000);
    expect(active()).toBe(0);
    toggle.click();
    vi.advanceTimersByTime(1000);
    expect(active()).toBe(1);
  });

  it("does not autoplay when the visitor prefers reduced motion", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
    initSlideshow(document, { interval: 1000 });
    vi.advanceTimersByTime(5000);
    expect(active()).toBe(0);
    (document.querySelector('[data-ss="next"]') as HTMLButtonElement).click();
    expect(active()).toBe(1);
  });

  it("only the active slide is exposed to assistive tech", () => {
    initSlideshow(document, { interval: 1000 });
    const hidden = [...document.querySelectorAll(".slide")].map((s) => s.getAttribute("aria-hidden"));
    expect(hidden).toEqual(["false", "true", "true", "true", "true", "true"]);
  });
});
