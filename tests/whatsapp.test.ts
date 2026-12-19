import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl, generalMessage, multiProductMessage, normaliseNumber, prebookMessage, productMessage } from "../src/whatsapp";
import { PRODUCTS, SITE } from "../src/config";

describe("normaliseNumber", () => {
  it("keeps digits only", () => expect(normaliseNumber("+91 98765-43210")).toBe("919876543210"));
  it("rejects implausible numbers", () => {
    expect(normaliseNumber("")).toBe("");
    expect(normaliseNumber("12345")).toBe("");
  });
});

describe("messages", () => {
  it("matches the brief's example for a product, with the product name swapped in", () => {
    expect(productMessage("Natural Floor Cleaner")).toBe(
      "Hello Zyptol Home! I am interested in pre-booking your Natural Floor Cleaner. Please share more details about the product and availability.",
    );
    for (const p of PRODUCTS) expect(productMessage(p)).toContain(p);
  });
  it("builds multi-product messages with a natural list", () => {
    const m = multiProductMessage(["Natural Floor Cleaner", "Natural Glass Cleaner", "Natural Hand Wash"], "  Garima  ");
    expect(m).toContain("My name is Garima.");
    expect(m).toContain("Natural Floor Cleaner, Natural Glass Cleaner and Natural Hand Wash");
  });
  it("falls back to a general message when nothing is selected", () => {
    expect(multiProductMessage([])).toBe(generalMessage());
  });
  it("has a general pre-book message", () => expect(prebookMessage()).toMatch(/pre-book/));
});

describe("buildWhatsAppUrl", () => {
  it("uses wa.me with the number and URL-encoded text", () => {
    const url = buildWhatsAppUrl("Hello & welcome?", "+91 98765 43210");
    expect(url).toBe("https://wa.me/919876543210?text=Hello%20%26%20welcome%3F");
  });
  it("round-trips the message", () => {
    const msg = productMessage("Natural Hand Wash");
    const u = new URL(buildWhatsAppUrl(msg, "919876543210"));
    expect(u.searchParams.get("text")).toBe(msg);
  });
});

describe("site config", () => {
  it("uses a digits-only WhatsApp number once set (or is still empty)", () => {
    expect(SITE.whatsappNumber).toMatch(/^(\d{8,15})?$/);
  });
  it("has exactly the five launch products", () => expect(PRODUCTS).toHaveLength(5));
});
