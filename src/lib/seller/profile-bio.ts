export const BIO_MAX_LENGTH = 280;

export function normalizeSellerBio(value: unknown) {
  if (typeof value !== "string") return null;
  return value.replace(/\r\n/g, "\n").trim();
}
