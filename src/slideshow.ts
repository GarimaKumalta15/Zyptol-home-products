/** Index of the slide that follows `current` when moving `step` places, wrapping around both ends. */
export function wrapIndex(current: number, step: number, length: number): number {
  if (length <= 0) return 0;
  return (((current + step) % length) + length) % length;
}

export interface SlideshowOptions {
  /** Milliseconds each slide stays on screen while autoplaying. */
  interval?: number;
  /** Horizontal swipe distance (px) that counts as a slide change. */
  swipeThreshold?: number;
}

/**
 * Accessible, dependency-free carousel.
 *
 * - Cross-fades slides (CSS does the animation; this only toggles `.is-active`).
 * - Autoplays, and pauses on hover, keyboard focus, hidden tab, or when the visitor presses pause.
 * - Does not autoplay at all when the visitor prefers reduced motion.
 * - Previous / next buttons, dot navigation, arrow keys and touch swipe.
 * - Without JavaScript the first slide simply shows (see CSS).
 */
export function initSlideshow(root: ParentNode = document, options: SlideshowOptions = {}): void {
  const interval = options.interval ?? 5200;
  const swipeThreshold = options.swipeThreshold ?? 40;

  const show = root.querySelector<HTMLElement>("[data-slideshow]");
  const controls = root.querySelector<HTMLElement>("[data-ss-controls]");
  if (!show) return;
  const slides = Array.from(show.querySelectorAll<HTMLElement>(".slide"));
  if (slides.length < 2) return;

  const dotsHost = controls?.querySelector<HTMLElement>("[data-ss-dots]") ?? null;
  const toggleBtn = controls?.querySelector<HTMLButtonElement>('[data-ss="toggle"]') ?? null;
  const list = show.querySelector<HTMLElement>("[data-slides]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let index = Math.max(0, slides.findIndex((s) => s.classList.contains("is-active")));
  let timer: number | undefined;
  let userPaused = reduceMotion; // reduced-motion visitors start paused
  let hovering = false;
  let focusing = false;

  // ---- dots ----
  const dots: HTMLButtonElement[] = [];
  if (dotsHost) {
    slides.forEach((_s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ss-dot";
      b.setAttribute("aria-label", `Go to slide ${i + 1} of ${slides.length}`);
      b.addEventListener("click", () => go(i, true));
      dotsHost.appendChild(b);
      dots.push(b);
    });
  }

  const render = (): void => {
    slides.forEach((s, i) => {
      const active = i === index;
      s.classList.toggle("is-active", active);
      s.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((d, i) => {
      if (i === index) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
  };

  const playing = (): boolean => !userPaused && !hovering && !focusing && !document.hidden;

  const syncLive = (): void => {
    // Announce slide changes only when the visitor is steering (not while it advances on its own).
    list?.setAttribute("aria-live", userPaused || hovering || focusing ? "polite" : "off");
  };

  const stop = (): void => {
    if (timer !== undefined) window.clearTimeout(timer);
    timer = undefined;
  };

  const schedule = (): void => {
    stop();
    if (playing()) timer = window.setTimeout(() => go(wrapIndex(index, 1, slides.length), false), interval);
  };

  function go(next: number, fromUser: boolean): void {
    index = wrapIndex(next, 0, slides.length);
    render();
    if (fromUser) syncLive();
    schedule();
  }

  const syncToggle = (): void => {
    if (!toggleBtn) return;
    toggleBtn.setAttribute("aria-pressed", String(userPaused));
    toggleBtn.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
    toggleBtn.classList.toggle("is-paused", userPaused);
  };

  // ---- controls ----
  controls?.querySelector('[data-ss="prev"]')?.addEventListener("click", () => go(wrapIndex(index, -1, slides.length), true));
  controls?.querySelector('[data-ss="next"]')?.addEventListener("click", () => go(wrapIndex(index, 1, slides.length), true));
  toggleBtn?.addEventListener("click", () => {
    userPaused = !userPaused;
    syncToggle();
    syncLive();
    schedule();
  });

  // ---- pause on hover / focus / hidden tab ----
  const hoverTargets = [show, controls].filter((el): el is HTMLElement => el !== null);
  hoverTargets.forEach((el) => {
    el.addEventListener("pointerenter", (e) => {
      if ((e as PointerEvent).pointerType === "mouse") {
        hovering = true;
        schedule();
      }
    });
    el.addEventListener("pointerleave", () => {
      hovering = false;
      schedule();
    });
    el.addEventListener("focusin", (e) => {
      // Only keyboard focus pauses; a tap/click that merely focuses the box must not freeze autoplay.
      let keyboard = true;
      try {
        keyboard = (e.target as HTMLElement).matches(":focus-visible");
      } catch {
        keyboard = true;
      }
      if (!keyboard) return;
      focusing = true;
      syncLive();
      schedule();
    });
    el.addEventListener("focusout", () => {
      focusing = false;
      syncLive();
      schedule();
    });
  });
  document.addEventListener("visibilitychange", schedule);

  // ---- keyboard ----
  show.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(wrapIndex(index, -1, slides.length), true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(wrapIndex(index, 1, slides.length), true);
    }
  });

  // ---- touch swipe ----
  let startX = 0;
  let startY = 0;
  let tracking = false;
  show.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    tracking = true;
    startX = e.clientX;
    startY = e.clientY;
  });
  show.addEventListener("pointerup", (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) >= swipeThreshold && Math.abs(dx) > Math.abs(dy) * 1.2) {
      go(wrapIndex(index, dx < 0 ? 1 : -1, slides.length), true);
    }
  });
  show.addEventListener("pointercancel", () => {
    tracking = false;
  });

  // ---- go live ----
  controls?.removeAttribute("hidden");
  syncToggle();
  syncLive();
  render();
  schedule();
}
