export const SUPPORTED_CARD_BRANDS = ["Visa", "Mastercard", "Amex"] as const;

export type SupportedCardBrand = (typeof SUPPORTED_CARD_BRANDS)[number];

/** Visa starts with 4. Mastercard is 51–55 or 2221–2720. Amex is 34 or 37. */
export function detectCardBrand(value: string): SupportedCardBrand | null {
  const digits = value.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(digits)) return "Mastercard";
  if (/^2(?:2[2-9]\d|[3-6]\d{2}|7(?:[01]\d|20))/.test(digits)) return "Mastercard";
  if (digits.startsWith("34") || digits.startsWith("37")) return "Amex";
  return null;
}

export function formatEnteredCardNumber(value: string) {
  const brand = detectCardBrand(value);
  const max = brand === "Amex" ? 15 : 16;
  const digits = value.replace(/\D/g, "").slice(0, max);
  if (detectCardBrand(digits) === "Amex") {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean).join(" ");
  }
  return digits.replace(/(.{4})(?=.)/g, "$1 ");
}

export function maskedCardNumber(last4: string) {
  const tail = last4.replace(/\D/g, "").slice(-4);
  return `**** **** **** ${tail}`;
}
