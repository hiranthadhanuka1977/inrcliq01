import Link from "next/link";
import {
  SellerBillingCardForm,
  SellerBillingPlanForm,
  SellerBillingStatusAction,
} from "@/components/seller/SellerBillingActions";
import { CardBrandLogo } from "@/components/seller/CardBrandLogo";
import { maskedCardNumber } from "@/lib/seller/card-brand";
import type { SellerBillingDetails } from "@/lib/seller/membership";

const SCOPE =
  "This page is only your Verified Seller Tools plan. Fan payments and fan memberships stay in Wallet and Subscriptions.";

export function SellerBillingEmpty() {
  return (
    <section className="seller-panel" aria-labelledby="seller-billing-title">
      <header className="seller-panel__head">
        <h1 className="seller-panel__title" id="seller-billing-title">
          Billing
        </h1>
        <p className="seller-panel__subtitle">{SCOPE}</p>
      </header>
      <div className="seller-billing">
        <section className="seller-billing__section" aria-labelledby="seller-billing-empty">
          <h2 id="seller-billing-empty">Subscription</h2>
          <p className="seller-billing__note">You do not have a Seller Tools subscription yet.</p>
          <Link href="/seller/membership/plan" className="btn btn--primary">
            Choose a plan
          </Link>
        </section>
      </div>
    </section>
  );
}

export function SellerBillingView({ billing }: { billing: SellerBillingDetails }) {
  const periodFacts = [
    ["Price", billing.priceLabel],
    ["Billing", `${billing.intervalLabel}. ${billing.priceDetail}`],
    ["Started", billing.startedLabel],
    ...(billing.cancelledOnLabel ? [["Cancelled", billing.cancelledOnLabel]] : []),
    [billing.periodCaption, billing.periodValue],
    ...(billing.active ? [[billing.nextTitle, billing.nextDetail]] : []),
  ];
  const paymentNotice =
    billing.pastDue || (billing.active && !billing.cardLabel) ? billing.notice : null;
  const subscriptionNotice = paymentNotice ? null : billing.notice;

  return (
    <section className="seller-panel" aria-labelledby="seller-billing-title">
      <header className="seller-panel__head">
        <h1 className="seller-panel__title" id="seller-billing-title">
          Billing
        </h1>
        <p className="seller-panel__subtitle">{SCOPE}</p>
      </header>

      <div className="seller-billing">
        <section className="seller-billing__section" aria-labelledby="seller-billing-plan">
          <div className="seller-billing__section-head">
            <h2 id="seller-billing-plan">{billing.planName}</h2>
            <p className={`seller-billing__badge seller-billing__badge--${billing.statusTone}`}>
              {billing.statusLabel}
            </p>
          </div>
          <p className="seller-billing__summary">{billing.statusSummary}</p>
          {subscriptionNotice ? (
            <p className="seller-billing__status" role="status">
              {subscriptionNotice}
            </p>
          ) : null}
          <dl className="seller-billing__facts">
            {periodFacts.map(([label, value]) => (
              <div className="seller-billing__fact" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <SellerBillingStatusAction
            active={billing.active}
            cancelled={billing.cancelled}
            expired={billing.expired}
            periodValue={billing.periodValue}
          />
        </section>

        <section className="seller-billing__section" aria-labelledby="seller-billing-method">
          <h2 id="seller-billing-method">Payment method</h2>
          {billing.cardLast4 ? (
            <div className="seller-billing__saved-card">
              {billing.cardBrand ? <CardBrandLogo brand={billing.cardBrand} /> : null}
              <div>
                <p className="seller-billing__method">{maskedCardNumber(billing.cardLast4)}</p>
                {billing.cardExpiryLabel ? (
                  <p className="seller-billing__note">Expires {billing.cardExpiryLabel}</p>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="seller-billing__method">No card on file</p>
          )}
          {paymentNotice ? (
            <p className="seller-billing__status" role="status">
              {paymentNotice}
            </p>
          ) : null}
          {billing.cancelled && !billing.cardLabel ? (
            <p className="seller-billing__note">
              Add a card after you resume, before the next renewal.
            </p>
          ) : null}
          <SellerBillingCardForm
            active={billing.active}
            pastDue={billing.pastDue}
          />
        </section>

        {billing.active ? (
          <section className="seller-billing__section" aria-labelledby="seller-billing-change">
            <h2 id="seller-billing-change">Change plan</h2>
            <SellerBillingPlanForm
              currentInterval={billing.interval}
              scheduledInterval={billing.scheduledInterval}
              periodValue={billing.periodValue}
              planOptions={billing.planOptions}
            />
          </section>
        ) : null}

        <section className="seller-billing__section" aria-labelledby="seller-billing-history">
          <h2 id="seller-billing-history">Payment history</h2>
          {billing.charges.length === 0 ? (
            <p className="seller-billing__note">No charges are recorded yet.</p>
          ) : (
            <table className="seller-billing__history">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Description</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                  <th scope="col">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {billing.charges.map((charge) => (
                  <tr key={charge.id}>
                    <td>{charge.paidLabel}</td>
                    <td>{charge.label}</td>
                    <td>{charge.amountLabel}</td>
                    <td>{charge.statusLabel}</td>
                    <td>
                      <a
                        className="seller-billing__invoice"
                        href={`/api/seller/membership/invoices/${charge.id}`}
                      >
                        Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="seller-billing__note">{billing.demoNote}</p>
        </section>
      </div>
    </section>
  );
}
