import { SITE } from "./config";

/** Keeps digits only. Returns "" unless the result is a plausible international number (8–15 digits). */
export function normaliseNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : "";
}

export function buildWhatsAppUrl(message: string, number: string = SITE.whatsappNumber): string {
  const n = normaliseNumber(number);
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

export function generalMessage(): string {
  return "Hello Zyptol Home! I would like to know more about your products and the launch. Please share more details.";
}

export function prebookMessage(): string {
  return "Hello Zyptol Home! I would like to pre-book from your launch range. Please share more details about the products and availability.";
}

export function productMessage(product: string): string {
  return `Hello Zyptol Home! I am interested in pre-booking your ${product}. Please share more details about the product and availability.`;
}

function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function multiProductMessage(products: readonly string[], customerName = ""): string {
  const name = customerName.trim().replace(/\s+/g, " ").slice(0, 60);
  const intro = name ? `Hello Zyptol Home! My name is ${name}.` : "Hello Zyptol Home!";
  if (products.length === 0) return generalMessage();
  if (products.length === 1) return productMessage(products[0] as string).replace("Hello Zyptol Home!", intro);
  return `${intro} I am interested in pre-booking: ${joinList(products)}. Please share more details about these products and availability.`;
}

export const hasValidNumber = (number: string = SITE.whatsappNumber): boolean => normaliseNumber(number) !== "";
