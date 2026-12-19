import { SITE } from "./config";
import { buildWhatsAppUrl, generalMessage, hasValidNumber, multiProductMessage, normaliseNumber, prebookMessage, productMessage } from "./whatsapp";

function must<T extends Element>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

/** Product buttons: <a data-wa-product="Natural Floor Cleaner"> and general buttons: <a data-wa="general"> */
export function initWhatsAppLinks(): void {
  document.querySelectorAll<HTMLAnchorElement>("[data-wa-product]").forEach((a) => {
    a.href = buildWhatsAppUrl(productMessage(a.dataset.waProduct ?? ""));
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-wa="general"]').forEach((a) => {
    a.href = buildWhatsAppUrl(generalMessage());
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-wa="prebook"]').forEach((a) => {
    a.href = buildWhatsAppUrl(prebookMessage());
  });
  document.querySelectorAll<HTMLAnchorElement>("[data-wa-product], [data-wa]").forEach((a) => {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
  if (!hasValidNumber()) {
    console.info("[Zyptol] WhatsApp number not set yet - add it in src/config.ts (whatsappNumber).");
  }
  const display = document.querySelector<HTMLElement>("[data-wa-number]");
  const n = normaliseNumber(SITE.whatsappNumber);
  if (display) display.textContent = n ? `+${n}` : "Message us on WhatsApp";
}

export function initPrebookBuilder(): void {
  const form = document.querySelector<HTMLFormElement>("#prebook-form");
  if (!form) return;
  const submit = must<HTMLAnchorElement>("#prebook-submit", form);
  const nameInput = must<HTMLInputElement>("#customer-name", form);
  const toggle = must<HTMLButtonElement>("#select-all", form);
  const hint = must<HTMLElement>("#prebook-hint", form);
  const boxes = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="product"]'));

  const selected = (): string[] => boxes.filter((b) => b.checked).map((b) => b.value);

  const update = (): void => {
    const items = selected();
    const ready = items.length > 0;
    submit.setAttribute("aria-disabled", String(!ready));
    submit.classList.toggle("is-disabled", !ready);
    submit.href = ready ? buildWhatsAppUrl(multiProductMessage(items, nameInput.value)) : "#prebook";
    must<HTMLElement>("[data-label]", submit).textContent = ready
      ? `Pre-book ${items.length} product${items.length > 1 ? "s" : ""} on WhatsApp`
      : "Choose a product to continue";
    hint.textContent = ready ? "WhatsApp will open with your message already written." : "Select at least one product above.";
    toggle.textContent = items.length === boxes.length ? "Clear all" : "Select all";
    boxes.forEach((b) => b.closest("label")?.classList.toggle("is-checked", b.checked));
  };

  form.addEventListener("input", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  toggle.addEventListener("click", () => {
    const all = selected().length !== boxes.length;
    boxes.forEach((b) => {
      b.checked = all;
    });
    update();
  });
  submit.addEventListener("click", (e) => {
    if (submit.getAttribute("aria-disabled") === "true") e.preventDefault();
  });
  submit.target = "_blank";
  submit.rel = "noopener noreferrer";

  // product cards can pre-select an item in the builder
  document.querySelectorAll<HTMLElement>("[data-add-to-builder]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const box = boxes.find((b) => b.value === btn.dataset.addToBuilder);
      if (box) {
        box.checked = true;
        update();
      }
    });
  });
  update();
}

export function initNav(): void {
  const header = must<HTMLElement>(".site-header");
  const btn = must<HTMLButtonElement>(".nav-toggle");
  const nav = must<HTMLElement>("#site-nav");

  const setOpen = (open: boolean): void => {
    btn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };
  btn.addEventListener("click", () => setOpen(btn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  const onScroll = (): void => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // highlight the active section link
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const map = new Map<string, HTMLAnchorElement>();
  links.forEach((l) => map.set(l.hash.slice(1), l));
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (en.isIntersecting) {
          links.forEach((l) => l.classList.remove("is-active"));
          map.get(en.target.id)?.classList.add("is-active");
        }
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  map.forEach((_l, id) => {
    const sec = document.getElementById(id);
    if (sec) io.observe(sec);
  });
}

export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  items.forEach((el, i) => {
    el.style.setProperty("--d", `${(i % 4) * 70}ms`);
    io.observe(el);
  });
}

export function initYear(): void {
  document.querySelectorAll<HTMLElement>("[data-year]").forEach((el) => (el.textContent = String(new Date().getFullYear())));
}
