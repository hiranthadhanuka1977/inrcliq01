"use client";

import { useEffect, useId, useState } from "react";
import type { SupportedCardBrand } from "@/lib/seller/card-brand";

export function CvcWhereHint({ brand }: { brand: SupportedCardBrand | null }) {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  const amex = brand === "Amex";

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <span className={`cvc-hint${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="cvc-hint__trigger"
        aria-expanded={open}
        aria-controls={tipId}
        onClick={(event) => {
          event.preventDefault();
          setOpen((value) => !value);
        }}
      >
        Where is this?
      </button>
      <span id={tipId} className="cvc-hint__popover" role="tooltip">
        {amex ? <AmexFront /> : <CardBack />}
        <span className="cvc-hint__copy">
          {amex
            ? "Four digits on the front of the card, above the card number."
            : "Three digits on the back of the card, to the right of the signature strip."}
        </span>
        {amex ? null : (
          <span className="cvc-hint__copy">
            American Express prints four digits on the front, above the card number.
          </span>
        )}
      </span>
    </span>
  );
}

function CardBack() {
  return (
    <svg className="cvc-hint__card" viewBox="0 0 148 84" aria-hidden="true">
      <rect x="1" y="1" width="146" height="82" rx="8" fill="currentColor" opacity="0.12" stroke="currentColor" />
      <rect x="1" y="16" width="146" height="14" fill="currentColor" opacity="0.55" />
      <rect x="14" y="44" width="78" height="16" rx="2" fill="currentColor" opacity="0.2" />
      <rect x="100" y="44" width="32" height="16" rx="2" className="cvc-hint__code" />
      <text x="116" y="55.5" textAnchor="middle" className="cvc-hint__digits">
        123
      </text>
    </svg>
  );
}

function AmexFront() {
  return (
    <svg className="cvc-hint__card" viewBox="0 0 148 84" aria-hidden="true">
      <rect x="1" y="1" width="146" height="82" rx="8" fill="currentColor" opacity="0.12" stroke="currentColor" />
      <rect x="14" y="16" width="28" height="20" rx="3" fill="currentColor" opacity="0.35" />
      <rect x="100" y="18" width="34" height="16" rx="2" className="cvc-hint__code" />
      <text x="117" y="29.5" textAnchor="middle" className="cvc-hint__digits">
        1234
      </text>
      <text x="14" y="62" className="cvc-hint__pan">
        •••• •••••• •••••
      </text>
    </svg>
  );
}
