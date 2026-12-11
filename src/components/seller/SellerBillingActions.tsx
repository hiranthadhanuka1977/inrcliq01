"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CardBrandMark } from "@/components/seller/CardBrandLogo";
import { CvcWhereHint } from "@/components/seller/CvcWhereHint";
import { detectCardBrand, formatEnteredCardNumber } from "@/lib/seller/card-brand";
import type { MembershipInterval } from "@/lib/seller/constants";

type PlanOption = {
  interval: MembershipInterval;
  label: string;
  priceLabel: string;
  dueLabel: string;
};

type CardDraft = {
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
};

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

function draftFromFields(number: string, expiry: string): CardDraft | null {
  const digits = number.replace(/\D/g, "");
  const expiryDigits = expiry.replace(/\D/g, "");
  const brand = detectCardBrand(digits);
  if (!brand || digits.length < 12 || expiryDigits.length !== 4) return null;
  const expMonth = Number(expiryDigits.slice(0, 2));
  const expYear = 2000 + Number(expiryDigits.slice(2));
  if (expMonth < 1 || expMonth > 12) return null;
  return { brand, last4: digits.slice(-4), expMonth, expYear };
}

function useBillingPost() {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function post(url: string, body?: unknown, key?: string) {
    setBusy(key ?? url);
    setError(null);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(payload?.error || "That change could not be saved.");
      }
      router.refresh();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "That change could not be saved.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  return { busy, error, post };
}

export function SellerBillingStatusAction({
  active,
  cancelled,
  expired,
  periodValue,
}: {
  active: boolean;
  cancelled: boolean;
  expired: boolean;
  periodValue: string;
}) {
  const { busy, error, post } = useBillingPost();

  if (!active && !cancelled && !expired) return null;

  return (
    <div className="seller-billing__section-action">
      {expired ? (
        <>
          <p className="seller-billing__note">
            Reactivate starts a new period. Your collection, special requests, and bookings stay.
            You choose the plan and the card again.
          </p>
          <Link href="/seller/membership/plan" className="btn btn--primary">
            Reactivate
          </Link>
        </>
      ) : null}

      {cancelled ? (
        <>
          <p className="seller-billing__note">
            Resume keeps this end date, {periodValue}. Nothing new is recorded until the next
            renewal.
          </p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => void post("/api/seller/membership/resume", {}, "resume")}
            disabled={busy !== null}
          >
            {busy === "resume" ? "Resuming…" : "Resume subscription"}
          </button>
        </>
      ) : null}

      {active ? (
        <Link href="/seller/billing/cancel" className="seller-billing__cancel">
          Cancel subscription
        </Link>
      ) : null}

      {error ? (
        <p className="seller-billing__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SellerBillingPlanForm({
  currentInterval,
  scheduledInterval,
  periodValue,
  planOptions,
}: {
  currentInterval: MembershipInterval;
  scheduledInterval: MembershipInterval | null;
  periodValue: string;
  planOptions: PlanOption[];
}) {
  const { busy, error, post } = useBillingPost();
  const [interval, setInterval] = useState<MembershipInterval>(
    scheduledInterval ?? currentInterval,
  );
  const planChanged = interval !== currentInterval || scheduledInterval !== null;
  const scheduleLabel =
    interval === currentInterval && scheduledInterval
      ? "Keep the current plan"
      : "Schedule change";

  return (
    <>
      <p className="seller-billing__note">
        A change starts on {periodValue}. This period keeps the current price.
      </p>
      <div className="seller-billing__plan-options">
        {planOptions.map((option) => (
          <label key={option.interval} className="seller-billing__plan-option">
            <input
              type="radio"
              name="billing-interval"
              value={option.interval}
              checked={interval === option.interval}
              onChange={() => setInterval(option.interval)}
            />
            <span>
              <strong>{option.label}</strong>
              <span>
                {option.priceLabel}. {option.dueLabel}.
              </span>
            </span>
          </label>
        ))}
      </div>
      {planChanged ? (
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => void post("/api/seller/membership/plan", { interval }, "plan")}
          disabled={busy !== null}
        >
          {busy === "plan" ? "Saving…" : scheduleLabel}
        </button>
      ) : null}
      {error ? (
        <p className="seller-billing__error" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}

export function SellerBillingCardForm({
  active,
  pastDue,
}: {
  active: boolean;
  pastDue: boolean;
}) {
  const { busy, error, post } = useBillingPost();
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [showCard, setShowCard] = useState(pastDue);
  const [invalid, setInvalid] = useState<string | null>(null);

  if (!active && !pastDue) return null;

  function saveCard() {
    const card = draftFromFields(cardNumber, cardExpiry);
    if (!detectCardBrand(cardNumber)) {
      setInvalid("Use a Visa, Mastercard, or American Express card.");
      return;
    }
    if (!card || cardCvv.replace(/\D/g, "").length < 3) {
      setInvalid("Enter a card number, an expiry, and a security code. The full number is not stored.");
      return;
    }
    setInvalid(null);
    void post("/api/seller/membership/payment-method", { card }, "card").then((ok) => {
      if (!ok) return;
      setCardNumber("");
      setCardExpiry("");
      setCardCvv("");
      if (!pastDue) setShowCard(false);
    });
  }

  return (
    <div className="seller-billing__card-form">
      {pastDue ? (
        <p className="seller-billing__note">
          Save a card that is not expired. That records the renewal and opens a new period today.
        </p>
      ) : null}
      {!showCard ? (
        <button type="button" className="btn btn--secondary" onClick={() => setShowCard(true)}>
          Update card
        </button>
      ) : (
        <form
          className="seller-billing__form"
          onSubmit={(event) => {
            event.preventDefault();
            saveCard();
          }}
        >
          <div className="seller-billing__card-fields">
            <label className="seller-billing__card-field">
              <span>Card number</span>
              <span className="seller-billing__card-number">
                <input
                  className="seller-billing__input"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={formatEnteredCardNumber(cardNumber)}
                  onChange={(event) => setCardNumber(formatEnteredCardNumber(event.target.value))}
                  placeholder="1234 1234 1234 1234"
                  required
                />
                <CardBrandMark brand={detectCardBrand(cardNumber)} />
              </span>
            </label>
            <div className="seller-billing__card-field-row">
              <label className="seller-billing__card-field">
                <span>Expiry</span>
                <input
                  className="seller-billing__input"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  value={cardExpiry}
                  onChange={(event) => setCardExpiry(formatExpiry(event.target.value))}
                  placeholder="MM / YY"
                  required
                />
              </label>
              <label className="seller-billing__card-field">
                <span className="cvc-field-label">
                  <span>CVC</span>
                  <CvcWhereHint brand={detectCardBrand(cardNumber)} />
                </span>
                <input
                  className="seller-billing__input"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={cardCvv}
                  onChange={(event) =>
                    setCardCvv(event.target.value.replace(/\D/g, "").slice(0, detectCardBrand(cardNumber) === "Amex" ? 4 : 3))
                  }
                  placeholder="CVC"
                  required
                />
              </label>
            </div>
          </div>
          <p className="seller-billing__note">
            Only the brand, the last four digits, and the expiry are saved.
          </p>
          {invalid ? (
            <p className="seller-billing__error" role="alert">
              {invalid}
            </p>
          ) : null}
          {error ? (
            <p className="seller-billing__error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="seller-billing__form-actions">
            <button type="submit" className="btn btn--primary" disabled={busy !== null}>
              {busy === "card" ? "Saving…" : "Save card"}
            </button>
            {pastDue ? null : (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setShowCard(false)}
                disabled={busy !== null}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
