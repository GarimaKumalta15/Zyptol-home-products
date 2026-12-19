export interface Remaining {
  readonly total: number; // milliseconds, never negative
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly done: boolean;
}

const SEC = 1000;

/**
 * Pure function: time left between `now` and `target` (both epoch ms). Clamped at zero.
 * Seconds are rounded UP, so the display counts 3, 2, 1 and only shows 00:00:00:00 once the
 * launch instant has really been reached (a tick landing a few ms late can never skip a number).
 */
export function getRemaining(now: number, target: number): Remaining {
  const total = Math.max(0, target - now);
  const secs = Math.ceil(total / SEC);
  return {
    total,
    days: Math.floor(secs / 86400),
    hours: Math.floor((secs % 86400) / 3600),
    minutes: Math.floor((secs % 3600) / 60),
    seconds: secs % 60,
    done: total === 0,
  };
}

export const pad = (n: number): string => String(n).padStart(2, "0");

type Unit = "days" | "hours" | "minutes" | "seconds";
const UNITS: readonly Unit[] = ["days", "hours", "minutes", "seconds"];

/**
 * Wires every `[data-countdown]` element on the page. Each root contains
 * `[data-cd="days|hours|minutes|seconds"]` cells and an optional `[data-cd-live]` message.
 * Time is always derived from Date.now() vs. an absolute instant, so it cannot drift
 * and does not depend on the visitor's time zone.
 */
export function initCountdowns(targetISO: string, scope: ParentNode = document): () => void {
  const target = Date.parse(targetISO);
  if (Number.isNaN(target)) throw new Error(`Invalid launch date: ${targetISO}`);

  const roots = Array.from(scope.querySelectorAll<HTMLElement>("[data-countdown]"));
  let timer: number | undefined;

  const render = (): boolean => {
    const r = getRemaining(Date.now(), target);
    for (const root of roots) {
      for (const unit of UNITS) {
        const el = root.querySelector<HTMLElement>(`[data-cd="${unit}"]`);
        if (el) el.textContent = pad(r[unit]);
      }
      root.classList.toggle("is-live", r.done);
      const live = root.querySelector<HTMLElement>("[data-cd-live]");
      if (live) live.hidden = !r.done;
    }
    return r.done;
  };

  const tick = (): void => {
    if (render()) return; // stops automatically at zero
    // schedule for just after the next whole second to stay aligned with the clock
    timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  };

  const onVisible = (): void => {
    if (document.visibilityState === "visible") {
      window.clearTimeout(timer);
      tick();
    }
  };

  document.addEventListener("visibilitychange", onVisible);
  tick();
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
