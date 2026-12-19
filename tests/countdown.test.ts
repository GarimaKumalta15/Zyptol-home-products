import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getRemaining, initCountdowns, pad } from "../src/countdown";
import { SITE } from "../src/config";

const LAUNCH = Date.parse(SITE.launchISO);

describe("launch instant", () => {
  it("is 12:00 AM IST on 4 January 2027 (= 3 Jan 2027 18:30 UTC)", () => {
    expect(new Date(LAUNCH).toISOString()).toBe("2027-01-03T18:30:00.000Z");
  });
});

describe("getRemaining", () => {
  it("splits time into days, hours, minutes, seconds", () => {
    const now = LAUNCH - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;
    expect(getRemaining(now, LAUNCH)).toMatchObject({ days: 2, hours: 3, minutes: 4, seconds: 5, done: false });
  });
  it("shows one second left, not zero", () => {
    expect(getRemaining(LAUNCH - 1000, LAUNCH)).toMatchObject({ days: 0, hours: 0, minutes: 0, seconds: 1, done: false });
  });
  it("is exactly zero at launch and done", () => {
    expect(getRemaining(LAUNCH, LAUNCH)).toMatchObject({ total: 0, days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
  });
  it("never goes negative after launch", () => {
    const r = getRemaining(LAUNCH + 9_999_999, LAUNCH);
    expect(r.total).toBe(0);
    expect([r.days, r.hours, r.minutes, r.seconds].every((n) => n === 0)).toBe(true);
    expect(r.done).toBe(true);
  });
  it("is independent of the device time zone (absolute instants only)", () => {
    const a = getRemaining(Date.parse("2026-12-19T20:00:00+05:30"), LAUNCH);
    const b = getRemaining(Date.parse("2026-12-19T14:30:00Z"), LAUNCH);
    expect(a).toEqual(b);
  });
  it("pads values to two digits", () => {
    expect(pad(3)).toBe("03");
    expect(pad(12)).toBe("12");
  });
});

describe("initCountdowns (DOM)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = `
      <div data-countdown>
        <div class="cd-grid">
          <span data-cd="days"></span><span data-cd="hours"></span><span data-cd="minutes"></span><span data-cd="seconds"></span>
        </div>
        <p data-cd-live hidden>We're Live!</p>
      </div>`;
  });
  afterEach(() => vi.useRealTimers());

  const text = (u: string) => document.querySelector(`[data-cd="${u}"]`)?.textContent;

  it("renders, ticks every second and stops at zero showing the live message", () => {
    vi.setSystemTime(LAUNCH - 3000);
    const stop = initCountdowns(SITE.launchISO);
    expect([text("days"), text("hours"), text("minutes"), text("seconds")]).toEqual(["00", "00", "00", "03"]);
    vi.advanceTimersByTime(1100);
    expect(text("seconds")).toBe("02");
    vi.advanceTimersByTime(2100);
    expect(text("seconds")).toBe("00");
    const root = document.querySelector<HTMLElement>("[data-countdown]")!;
    expect(root.classList.contains("is-live")).toBe(true);
    expect(document.querySelector<HTMLElement>("[data-cd-live]")!.hidden).toBe(false);
    expect(vi.getTimerCount()).toBe(0); // timer stopped, no more ticking
    stop();
  });

  it("shows the live message immediately if opened after launch", () => {
    vi.setSystemTime(LAUNCH + 86400_000);
    initCountdowns(SITE.launchISO);
    expect(text("days")).toBe("00");
    expect(document.querySelector<HTMLElement>("[data-cd-live]")!.hidden).toBe(false);
  });

  it("throws on an invalid launch date", () => {
    expect(() => initCountdowns("not-a-date")).toThrow();
  });
});
