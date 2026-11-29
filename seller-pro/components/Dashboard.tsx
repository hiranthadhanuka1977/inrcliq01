export type DashStat = {
  href: string;
  label: string;
  value: string;
  hint: string;
};

export type DashAction = {
  href: string;
  title: string;
  detail: string;
  go: string;
};

export type DashSlice = {
  label: string;
  value: number;
  color: string;
};

export type DashDay = {
  day: number;
  count: number;
  future: boolean;
};

export type DashMonth = {
  label: string;
  total: number;
  bars: DashDay[];
};

function Ring({ title, slices }: { title: string; slices: DashSlice[] }) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const summary = slices.map((slice) => `${slice.label} ${slice.value}`).join(", ");

  return (
    <article className="st-chart">
      <header className="st-chart__head">
        <h2>{title}</h2>
        <strong>{total}</strong>
      </header>
      <div className="st-ring">
        <svg viewBox="0 0 120 120" role="img" aria-label={`${title}. ${summary}.`}>
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#eef1f4" strokeWidth="14" />
          {slices.map((slice) => {
            const length = total === 0 ? 0 : (slice.value / total) * circumference;
            const node =
              length > 0 ? (
                <circle
                  key={slice.label}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth="14"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 60 60)"
                />
              ) : null;
            offset += length;
            return node;
          })}
          <text x="60" y="58" textAnchor="middle" className="st-ring__value">
            {total}
          </text>
          <text x="60" y="74" textAnchor="middle" className="st-ring__caption">
            requests
          </text>
        </svg>
        <ul className="st-legend">
          {slices.map((slice) => (
            <li key={slice.label}>
              <i style={{ background: slice.color }} />
              <span>{slice.label}</span>
              <strong>{slice.value}</strong>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function Split({
  title,
  href,
  slices,
  empty,
}: {
  title: string;
  href: string;
  slices: DashSlice[];
  empty: string;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const summary = total === 0 ? empty : slices.map((slice) => `${slice.label} ${slice.value}`).join(", ");

  return (
    <a className="st-split" href={href}>
      <header className="st-chart__head">
        <h2>{title}</h2>
      </header>
      <div className="st-split__bar" role="img" aria-label={`${title}. ${summary}.`}>
        {total === 0 ? (
          <span style={{ width: "100%", background: "#eef1f4" }} />
        ) : (
          slices.map((slice) =>
            slice.value > 0 ? (
              <span key={slice.label} style={{ width: `${(slice.value / total) * 100}%`, background: slice.color }} />
            ) : null,
          )
        )}
      </div>
      <ul className="st-legend">
        {slices.map((slice) => (
          <li key={slice.label}>
            <i style={{ background: slice.color }} />
            <span>{slice.label}</span>
            <strong>{slice.value}</strong>
          </li>
        ))}
      </ul>
    </a>
  );
}

function MonthChart({ month }: { month: DashMonth }) {
  const peak = Math.max(...month.bars.map((bar) => bar.count), 0);
  const summary =
    peak === 0
      ? `No requests opened in ${month.label}.`
      : `${month.total} requests opened in ${month.label}. Busiest day has ${peak}.`;

  return (
    <article className="st-chart st-chart--wide">
      <header className="st-chart__head">
        <div>
          <h2>Requests opened</h2>
          <p>{month.label}. A blue bar is a day a request was opened.</p>
        </div>
        <strong>{month.total}</strong>
      </header>
      <div
        className="st-columns"
        style={{ gridTemplateColumns: `repeat(${month.bars.length}, minmax(0, 1fr))` }}
        role="img"
        aria-label={summary}
      >
        {month.bars.map((bar) => (
          <div key={bar.day} className={bar.future ? "st-col is-future" : "st-col"} title={`${month.label} ${bar.day}: ${bar.count}`}>
            <i
              style={
                bar.count === 0
                  ? undefined
                  : { height: `${Math.max((bar.count / peak) * 100, 12)}%`, background: "var(--admin-accent)" }
              }
            />
            <small>{bar.day === 1 || bar.day % 5 === 0 ? bar.day : ""}</small>
          </div>
        ))}
      </div>
    </article>
  );
}

export function Dashboard({
  firstName,
  stats,
  actions,
  month,
  requests,
  collection,
  calendar,
}: {
  firstName: string;
  stats: DashStat[];
  actions: DashAction[];
  month: DashMonth;
  requests: DashSlice[];
  collection: DashSlice[];
  calendar: DashSlice[];
}) {
  return (
    <div className="st-dash">
      <div className="admin-pagehead">
        <div>
          <p className="admin-kicker">Seller Tools</p>
          <h1>Dashboard</h1>
          <p>Welcome back, {firstName}. These are the numbers for your collection, calendar, and service requests.</p>
        </div>
      </div>
      <section className="st-stats" aria-label="Seller stats">
        {stats.map((stat) => (
          <a key={stat.label} className="st-stat" href={stat.href}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <small>{stat.hint}</small>
          </a>
        ))}
      </section>
      <section className="st-charts" aria-label="Charts">
        <MonthChart month={month} />
        <Ring title="Where requests stand" slices={requests} />
        <div className="st-chart st-chart__splits">
          <Split
            title="Collection"
            href="/seller-pro/collection"
            slices={collection}
            empty="No products yet"
          />
          <Split
            title="This month"
            href="/seller-pro/service-requests"
            slices={calendar}
            empty="No days booked or blocked"
          />
        </div>
      </section>
      <section className="st-next" aria-labelledby="st-next-title">
        <h2 id="st-next-title">Do next</h2>
        <ul className="st-actions">
          {actions.map((action) => (
            <li key={action.title}>
              <a className="st-action" href={action.href}>
                <span>
                  <strong>{action.title}</strong>
                  <p>{action.detail}</p>
                </span>
                <span className="st-action__go">{action.go}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
