import Link from "next/link";
import { SellerExpiredNotice } from "@/components/seller/SellerExpiredNotice";
import type { SellerBillingDetails } from "@/lib/seller/membership";

export function SellerBillingView({ billing }: { billing: SellerBillingDetails }) {
  const rows = [
    ["Plan", billing.planName],
    ["Billing", billing.intervalLabel],
    ["Price", billing.priceLabel],
    ["Charge", billing.priceDetail],
    ["Status", billing.statusLabel],
    ["Started", billing.startedLabel],
    [billing.periodCaption, billing.periodValue],
  ];

  return (
    <section className="seller-panel" aria-labelledby="seller-billing-title">
      <header className="seller-panel__head">
        <h1 className="seller-panel__title" id="seller-billing-title">
          Billing
        </h1>
        <p className="seller-panel__subtitle">
          {billing.expired
            ? "Your subscription has expired. Your seller data is still here. Reactivate to manage Seller Tools again."
            : "Your Seller Tools subscription. The plan, the price, and the date this period ends are below. If you cancel, Seller Tools stay open until that date."}
        </p>
      </header>

      <div className="seller-billing">
        {billing.expired ? <SellerExpiredNotice /> : null}

        {billing.cancelled ? (
          <p className="seller-billing__status" role="status">
            <svg
              className="seller-billing__status-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>Cancellation is scheduled. Access ends on {billing.periodValue}.</span>
          </p>
        ) : null}

        <dl className="seller-billing__card">
          {rows.map(([label, value]) => (
            <div className="seller-billing__row" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <p className="seller-billing__note">{billing.demoNote}</p>

        {billing.cancelled || billing.expired ? null : (
          <Link href="/seller/billing/cancel" className="seller-billing__cancel">
            Cancel subscription
          </Link>
        )}
      </div>
    </section>
  );
}
