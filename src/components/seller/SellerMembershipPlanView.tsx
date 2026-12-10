"use client";

import Link from "next/link";
import { useState } from "react";
import { MembershipArt } from "@/components/seller/SellerIllustrations";
import {
  membershipQuote,
  type MembershipInterval,
} from "@/lib/seller/constants";

const UNLOCKS = [
  "Seller Tools for your collection, special requests, and fan subscriptions",
  "Exclusive drops and a verified creator badge after payment",
  "Bookings and payouts on this adult account",
];

export function SellerMembershipPlanView({
  firstName,
  initialInterval = "month",
}: {
  firstName?: string | null;
  initialInterval?: MembershipInterval;
}) {
  const name = firstName?.trim() || "Creator";
  const [interval, setInterval] = useState<MembershipInterval>(initialInterval);
  const quote = membershipQuote(interval);
  const rules = [
    interval === "year"
      ? `${quote.dueTodayLabel} is due today, then every year until you cancel. That is ${quote.monthlyLabel} a month, ${quote.discountPercent}% off the monthly price.`
      : `${quote.dueTodayLabel} is due today, then every month until you cancel.`,
    "Cancel any time from Seller Tools. Access stays until the end of the period you already paid.",
    "The membership belongs to this account only. It is not transferable.",
    "Merchandise, services, and payouts still follow InrCliq creator rules.",
    "This checkout is a demo. No real card is charged.",
  ];

  return (
    <section className="seller-age-verify seller-plan" aria-labelledby="seller-plan-title">
      <header className="seller-age-verify__intro">
        <p className="seller-verify__eyebrow">Verified membership</p>
        <h1 className="seller-verify__title" id="seller-plan-title">
          Review before you pay
        </h1>
        <p className="seller-verify__lead">
          Your age is already confirmed, {name}. Choose monthly or annual, then continue to pay.
        </p>
      </header>

      <div className="seller-plan__summary">
        <MembershipArt />
        <div>
          <p className="seller-plan__price">
            {quote.compareMonthlyLabel ? (
              <s className="seller-plan__compare">{quote.compareMonthlyLabel}</s>
            ) : null}
            <strong>{quote.monthlyLabel}</strong>
            <span> / {quote.periodLabel}</span>
          </p>
          <p className="seller-plan__due">{quote.dueText}</p>
        </div>
      </div>

      <fieldset className="seller-plan__intervals">
        <legend>Choose a subscription</legend>
        <div className="seller-plan__interval-options">
          <IntervalOption
            value="month"
            selected={interval === "month"}
            title="Monthly"
            price={membershipQuote("month").monthlyLabel}
            detail="Billed every month"
            onSelect={setInterval}
          />
          <IntervalOption
            value="year"
            selected={interval === "year"}
            title="Annual"
            price={membershipQuote("year").monthlyLabel}
            detail={`Billed ${membershipQuote("year").dueTodayLabel} once a year`}
            badge={`Save ${membershipQuote("year").discountPercent}%`}
            onSelect={setInterval}
          />
        </div>
      </fieldset>

      <section className="seller-plan__block" aria-labelledby="seller-plan-unlocks">
        <h2 id="seller-plan-unlocks">What this payment unlocks</h2>
        <ul>
          {UNLOCKS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="seller-plan__block" aria-labelledby="seller-plan-rules">
        <h2 id="seller-plan-rules">Subscription rules</h2>
        <ul>
          {rules.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <div className="seller-age-verify__actions">
        <Link href="/seller#verified-membership" className="btn btn--secondary">
          Back
        </Link>
        <Link
          href={`/seller/membership/checkout?interval=${interval}`}
          className="btn btn--primary"
        >
          Continue and pay
        </Link>
      </div>
    </section>
  );
}

function IntervalOption({
  value,
  selected,
  title,
  price,
  detail,
  badge,
  onSelect,
}: {
  value: MembershipInterval;
  selected: boolean;
  title: string;
  price: string;
  detail: string;
  badge?: string;
  onSelect: (value: MembershipInterval) => void;
}) {
  return (
    <label className={`seller-plan__interval${selected ? " is-selected" : ""}`}>
      <input
        type="radio"
        name="membership-interval"
        value={value}
        checked={selected}
        onChange={() => onSelect(value)}
      />
      <span className="seller-plan__interval-head">
        <span className="seller-plan__interval-title">{title}</span>
        {badge ? <span className="seller-plan__interval-badge">{badge}</span> : null}
      </span>
      <span className="seller-plan__interval-price">
        {price}
        <span> / month</span>
      </span>
      <span className="seller-plan__interval-detail">{detail}</span>
    </label>
  );
}
