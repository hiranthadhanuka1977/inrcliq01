import Link from "next/link";
import { SellerExpiredNotice } from "@/components/seller/SellerExpiredNotice";
import { MerchArt, ServicesArt, UnlockArt } from "@/components/seller/SellerIllustrations";
import {
  formatCompactCount,
  formatCompactMoney,
  type CollectionSummaryStats,
  type DailyViewPoint,
  type ServiceRequestsSummaryStats,
} from "@/lib/seller/dashboard-stats";

type DashboardStat = {
  label: string;
  value: string;
  hint?: string;
};

const BASE_CARDS = [
  {
    id: "collection" as const,
    href: "/seller/collection",
    title: "Collection",
    text: "Manage products, pricing, and what’s available in your storefront.",
    requiresSpecialRequests: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    ),
  },
  {
    id: "service-requests" as const,
    href: "/seller/service-requests",
    title: "Special requests",
    text: "Set up how fans book you — offerings, availability, and request flow.",
    requiresSpecialRequests: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="m9 16 2 2 4-4" />
      </svg>
    ),
  },
] as const;

function collectionStatsList(stats: CollectionSummaryStats): DashboardStat[] {
  return [
    {
      label: "Products",
      value: formatCompactCount(stats.products),
      hint:
        stats.products > 0
          ? `${stats.physical} physical · ${stats.digital} digital`
          : "None listed yet",
    },
    {
      label: "Sold",
      value: formatCompactCount(stats.sold),
      hint: stats.sold > 0 ? "From product sold labels" : "No sales signal yet",
    },
    {
      label: "Rating",
      value: stats.rating > 0 ? stats.rating.toFixed(1) : "—",
      hint: stats.onOffer > 0 ? `${stats.onOffer} on offer` : "Avg across products",
    },
  ];
}

function serviceRequestsStatsList(stats: ServiceRequestsSummaryStats): DashboardStat[] {
  return [
    {
      label: "Awaiting",
      value: formatCompactCount(stats.awaiting),
      hint: stats.awaiting > 0 ? "Need a response" : "Inbox clear",
    },
    {
      label: "Completed",
      value: formatCompactCount(stats.completed),
      hint:
        stats.activeCategories > 0
          ? `${stats.activeCategories} live categor${stats.activeCategories === 1 ? "y" : "ies"}`
          : "Accepted & delivered",
    },
    {
      label: "Earnings",
      value: formatCompactMoney(stats.earnings, stats.currency),
      hint: `${formatCompactCount(stats.liveOfferings)} live offering${
        stats.liveOfferings === 1 ? "" : "s"
      }`,
    },
  ];
}

function ViewsChart({
  points,
  monthLabel,
  monthViews,
  currency,
  subject,
}: {
  points: DailyViewPoint[];
  monthLabel: string;
  monthViews: number;
  currency: string;
  subject: string;
}) {
  const maxViews = Math.max(...points.map((point) => point.views), 1);

  return (
    <div className="seller-dash-chart" aria-label={`Daily views for ${monthLabel}`}>
      <div className="seller-dash-chart__head">
        <div>
          <span className="seller-dash-card__stat-label">Views</span>
          <strong className="seller-dash-card__stat-value">
            {formatCompactCount(monthViews)}
          </strong>
        </div>
        <span className="seller-dash-card__stat-hint">{monthLabel} · 30 days</span>
      </div>
      <div
        className="seller-dash-chart__bars"
        role="img"
        aria-label={`Bar chart of daily ${subject} views in ${monthLabel}`}
      >
        {points.map((point) => {
          const hasBar = point.views > 0;
          const monthName = monthLabel.split(" ")[0];
          return (
            <div
              key={point.day}
              className={`seller-dash-chart__bar-wrap${hasBar ? "" : " is-future"}`}
            >
              {hasBar ? (
                <>
                  <span
                    className="seller-dash-chart__bar"
                    style={{ height: `${Math.max((point.views / maxViews) * 100, 8)}%` }}
                  />
                  <span className="seller-dash-chart__tooltip" role="tooltip">
                    <strong>
                      {monthName} {point.label}
                    </strong>
                    <span>
                      {point.views} view{point.views === 1 ? "" : "s"}
                    </span>
                    {point.revenue > 0 ? (
                      <span>{formatCompactMoney(point.revenue, currency)} revenue</span>
                    ) : null}
                  </span>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SellerDashboard({
  firstName,
  membershipExpired = false,
  membershipPastDue = false,
  hasSpecialRequests = false,
  collectionStarted = false,
  serviceRequestsStarted = false,
  collectionStats,
  serviceRequestsStats,
}: {
  firstName?: string | null;
  membershipExpired?: boolean;
  membershipPastDue?: boolean;
  hasSpecialRequests?: boolean;
  collectionStarted?: boolean;
  serviceRequestsStarted?: boolean;
  collectionStats: CollectionSummaryStats;
  serviceRequestsStats?: ServiceRequestsSummaryStats | null;
}) {
  const name = firstName?.trim() || "Creator";
  const cards = BASE_CARDS.filter(
    (card) => !card.requiresSpecialRequests || hasSpecialRequests,
  );
  const showWelcome = !collectionStarted && !serviceRequestsStarted;

  return (
    <section className="seller-panel" aria-labelledby="seller-dash-title">
      <div className="seller-panel__head">
        <h1 className="seller-panel__title" id="seller-dash-title">
          {showWelcome ? "Start selling" : "Seller dashboard"}
        </h1>
        <p className="seller-panel__subtitle">
          {showWelcome
            ? `Welcome, ${name}. Your seller tools are open. Start a collection or set up special requests, and your sales will show up here.`
            : `Welcome back, ${name}. Manage your collection${
                hasSpecialRequests ? " and special request setup" : ""
              } from this portal.`}
        </p>
      </div>

      {membershipExpired ? <SellerExpiredNotice /> : null}
      {membershipPastDue ? (
        <SellerExpiredNotice
          actionHref="/seller/billing"
          actionLabel="Update card"
          message="A Seller Tools renewal did not go through. Update the card on Billing to manage Seller Tools again. Your data is still here."
        />
      ) : null}

      {showWelcome ? (
        <div className="seller-verify__hero">
          <UnlockArt />
          <div className="seller-verify__hero-copy">
            <p className="seller-verify__eyebrow">Seller tools</p>
            <h2 className="seller-verify__path-title">Nothing to chart yet</h2>
            <p className="seller-verify__lead">
              Views, sales, and earnings appear after you list something. Pick a collection, a
              service fans can book, or both.
            </p>
          </div>
        </div>
      ) : null}

      <div className={showWelcome ? "seller-dash-start-grid" : "seller-dash-grid"}>
        {cards.map((card) => {
          const started = card.id === "collection" ? collectionStarted : serviceRequestsStarted;
          if (!started) {
            return (
              <article key={card.href} className="seller-dash-start">
                {card.id === "collection" ? <MerchArt /> : <ServicesArt />}
                <h2>{card.title}</h2>
                <p>
                  {card.id === "collection"
                    ? "List physical merch or digital downloads. Fans buy them from your profile, including people who do not follow you yet."
                    : "Let fans book personalized text, audio, or video. You set the price, the format, and when it is delivered."}
                </p>
                <Link href={card.href} className="btn btn--primary">
                  {card.id === "collection" ? "Start a collection" : "Set up a service"}
                </Link>
              </article>
            );
          }

          const stats =
            card.id === "collection"
              ? collectionStatsList(collectionStats)
              : serviceRequestsStats
                ? serviceRequestsStatsList(serviceRequestsStats)
                : null;
          const showViewsChart =
            card.id === "collection"
              ? collectionStats.dailyViews.length > 0
              : Boolean(serviceRequestsStats && serviceRequestsStats.dailyViews.length > 0);
          const chartPoints =
            card.id === "collection" ? collectionStats.dailyViews : serviceRequestsStats?.dailyViews;
          const chartMonthLabel =
            card.id === "collection"
              ? collectionStats.monthLabel
              : serviceRequestsStats?.monthLabel;
          const chartMonthViews =
            card.id === "collection"
              ? collectionStats.monthViews
              : serviceRequestsStats?.monthViews;

          return (
            <Link
              key={card.href}
              href={card.href}
              className={`seller-dash-card${showViewsChart ? " seller-dash-card--with-chart" : ""}`}
            >
              <div className="seller-dash-card__top">
                <span className="seller-dash-card__icon" aria-hidden="true">
                  {card.icon}
                </span>
                <div className="seller-dash-card__copy">
                  <h2 className="seller-dash-card__title">{card.title}</h2>
                  <p className="seller-dash-card__text">{card.text}</p>
                </div>
              </div>

              {stats ? (
                <div className="seller-dash-card__metrics">
                  <div className="seller-dash-card__stats" aria-label={`${card.title} summary`}>
                    {stats.map((stat) => (
                      <div key={stat.label} className="seller-dash-card__stat">
                        <span className="seller-dash-card__stat-label">{stat.label}</span>
                        <strong className="seller-dash-card__stat-value">{stat.value}</strong>
                        {stat.hint ? (
                          <span className="seller-dash-card__stat-hint">{stat.hint}</span>
                        ) : null}
                      </div>
                    ))}
                  </div>

                  {showViewsChart && chartPoints && chartMonthLabel && chartMonthViews != null ? (
                    <ViewsChart
                      points={chartPoints}
                      monthLabel={chartMonthLabel}
                      monthViews={chartMonthViews}
                      currency={serviceRequestsStats?.currency ?? "USD"}
                      subject={card.id === "collection" ? "collection" : "special request"}
                    />
                  ) : null}
                </div>
              ) : null}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
