"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MEMBERSHIP_CANCEL_REASONS } from "@/lib/seller/constants";
import type { SellerBillingDetails } from "@/lib/seller/membership";

const CLOSES = [
  {
    title: "Verified seller tools",
    text: "The workspace where you run the seller side of this account: your products, the bookings fans make, and the tools that stay open only while Verified Seller Tools is active.",
  },
  {
    title: "Your collection and storefront",
    text: "The products fans can buy, the prices you set, and the storefront those listings live on.",
  },
  {
    title: "Service-request offerings and bookings",
    text: "The services you offer, the requests fans send, and the bookings on your calendar.",
  },
  {
    title: "Seller profile settings",
    text: "The public banner, the short bio under your name, and collection setup — storefront title, visibility, and how listings are set up.",
  },
];

export function SellerCancelMembershipView({
  planName,
  periodValue,
}: {
  planName: string;
  periodValue: string;
}) {
  const router = useRouter();
  const [reason, setReason] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmCancel() {
    if (!reason || cancelling) return;
    setCancelling(true);
    setError(null);
    try {
      const response = await fetch("/api/seller/membership/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        billing?: SellerBillingDetails;
        error?: string;
      } | null;
      if (!response.ok || !payload?.ok || !payload.billing) {
        throw new Error(payload?.error || "Unable to cancel Verified membership.");
      }
      router.push("/seller/billing");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to cancel Verified membership.");
      setCancelling(false);
    }
  }

  return (
    <section className="seller-panel" aria-labelledby="seller-cancel-title">
      <header className="seller-panel__head">
        <h1 className="seller-panel__title" id="seller-cancel-title">
          Cancel {planName}
        </h1>
        <p className="seller-panel__subtitle">
          Cancelling does not close Seller Tools today and does not charge a card. They stay open
          until the end of this period, then close.
        </p>
      </header>

      <div className="seller-cancel">
        <p className="seller-cancel__until">
          <span>Your subscription lasts until</span>
          <strong>{periodValue}</strong>
          <span>
            That is the end of the current billing period. Verified seller tools, your collection
            and storefront, service-request offerings and bookings, and seller profile settings stay
            available until then.
          </span>
        </p>

        <section className="seller-cancel__miss" aria-labelledby="seller-cancel-miss">
          <h2 id="seller-cancel-miss">What you will miss when Seller Tools close</h2>
          <ul>
            {CLOSES.map((item) => (
              <li key={item.title}>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <fieldset className="seller-cancel__reasons">
          <legend>Why are you cancelling?</legend>
          <div className="seller-cancel__reason-list">
            {MEMBERSHIP_CANCEL_REASONS.map((option) => (
              <label key={option.id} className="seller-cancel__reason">
                <input
                  type="radio"
                  name="cancel-reason"
                  value={option.id}
                  checked={reason === option.id}
                  onChange={() => setReason(option.id)}
                  required
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="seller-billing__note">
          This is a demonstration membership. No card is charged, and you stay verified until{" "}
          {periodValue}.
        </p>

        {error ? (
          <p className="seller-billing__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="seller-cancel__actions">
          <Link href="/seller/billing" className="btn btn--secondary">
            Keep Verified Seller Tools
          </Link>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => void confirmCancel()}
            disabled={!reason || cancelling}
          >
            {cancelling ? "Cancelling…" : "Confirm cancellation"}
          </button>
        </div>
      </div>
    </section>
  );
}
