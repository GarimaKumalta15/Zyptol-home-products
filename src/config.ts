/**
 * Single source of truth for site-wide settings.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │  ACTION REQUIRED BEFORE LAUNCH                                        │
 * │  Set `whatsappNumber` to the official Zyptol Home WhatsApp / DM /     │
 * │  pre-order number from the internship application, digits only with   │
 * │  the country code and no "+" or spaces. Example for India: "919XXXXXXXXX".│
 * │  Every WhatsApp button on the site reads this one value.              │
 * └──────────────────────────────────────────────────────────────────────┘
 */
export interface SiteConfig {
  readonly brand: string;
  readonly whatsappNumber: string;
  /** ISO-8601 with an explicit offset, so the instant is identical on every device. */
  readonly launchISO: string;
  readonly launchLabel: string;
}

export const SITE: SiteConfig = {
  brand: "Zyptol Home",
  whatsappNumber: "",
  launchISO: "2027-01-04T00:00:00+05:30", // 12:00 AM IST, 4 January 2027
  launchLabel: "4 January 2027, 12:00 AM IST",
};

export const PRODUCTS = [
  "Natural Floor Cleaner",
  "Natural Toilet Cleaner",
  "Natural Dishwash Liquid",
  "Natural Glass Cleaner",
  "Natural Hand Wash",
] as const;

export type ProductName = (typeof PRODUCTS)[number];
