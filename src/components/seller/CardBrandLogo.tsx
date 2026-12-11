import type { SupportedCardBrand } from "@/lib/seller/card-brand";

export function CardBrandMark({ brand }: { brand: SupportedCardBrand | null }) {
  if (!brand) {
    return (
      <svg className="card-brand-logo" viewBox="0 0 48 32" aria-hidden="true">
        <rect x="1.5" y="1.5" width="45" height="29" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="1.5" y="8" width="45" height="6" fill="currentColor" opacity="0.35" />
      </svg>
    );
  }
  return <CardBrandLogo brand={brand} />;
}

export function CardBrandLogo({ brand }: { brand: SupportedCardBrand }) {
  if (brand === "Mastercard") {
    return (
      <svg className="card-brand-logo" viewBox="0 0 48 32" role="img" aria-label="Mastercard">
        <rect width="48" height="32" rx="4" fill="#1a1f2b" />
        <circle cx="20" cy="16" r="8" fill="#eb001b" />
        <circle cx="28" cy="16" r="8" fill="#f79e1b" />
        <path d="M24 9.8a8 8 0 0 1 0 12.4 8 8 0 0 1 0-12.4z" fill="#ff5f00" />
      </svg>
    );
  }

  if (brand === "Amex") {
    return (
      <svg className="card-brand-logo" viewBox="0 0 48 32" role="img" aria-label="American Express">
        <rect width="48" height="32" rx="4" fill="#1f72cd" />
        <text
          x="24"
          y="19"
          textAnchor="middle"
          fill="#fff"
          fontFamily="Arial, sans-serif"
          fontSize="8"
          fontWeight="700"
        >
          AMEX
        </text>
      </svg>
    );
  }

  return (
    <svg className="card-brand-logo" viewBox="0 0 48 32" role="img" aria-label="Visa">
      <rect width="48" height="32" rx="4" fill="#1a1f71" />
      <text
        x="24"
        y="20"
        textAnchor="middle"
        fill="#fff"
        fontFamily="Arial, sans-serif"
        fontSize="11"
        fontWeight="700"
        fontStyle="italic"
      >
        VISA
      </text>
    </svg>
  );
}
