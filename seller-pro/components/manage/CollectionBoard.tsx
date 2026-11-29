import {
  getProductReadiness,
  isProductActive,
  isProductLive,
  type SellerCollectionConfig,
} from "@/lib/seller/collection-helpers";
import type { CollectionProduct } from "@/types/feed/collection";
import { StorefrontEditor } from "./StorefrontEditor";

type FilterId = "all" | "live" | "draft" | "paused";
type ViewId = "tiles" | "list";

function tone(product: CollectionProduct) {
  const status = getProductReadiness(product).status;
  if (status === "ready") return "admin-lozenge admin-lozenge--success";
  if (status === "needs_setup") return "admin-lozenge admin-lozenge--warning";
  if (status === "draft") return "admin-lozenge admin-lozenge--info";
  return "admin-lozenge";
}

function label(product: CollectionProduct) {
  const status = getProductReadiness(product).status;
  if (status === "ready") return "Live";
  if (status === "needs_setup") return "Finish setup";
  if (status === "draft") return "Draft";
  return "Paused";
}

function matches(product: CollectionProduct, filter: FilterId) {
  if (filter === "live") return isProductLive(product);
  if (filter === "paused") return !isProductActive(product);
  if (filter === "draft") return isProductActive(product) && !isProductLive(product);
  return true;
}

function libraryHref(filter: FilterId, view: ViewId) {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("filter", filter);
  if (view !== "tiles") params.set("view", view);
  const query = params.toString();
  return query ? `/seller-pro/collection?${query}` : "/seller-pro/collection";
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function demandScore(product: CollectionProduct) {
  return 18 + (hashString(product.id || product.name) % 82);
}

function spark(product: CollectionProduct) {
  const seed = hashString(`spark:${product.id}`);
  return [0, 1, 2, 3, 4].map((step) => 28 + ((seed >> (step * 3)) % 72));
}

function CollectionInsights({ products }: { products: CollectionProduct[] }) {
  const ranked = [...products].sort((left, right) => demandScore(right) - demandScore(left)).slice(0, 5);
  const peak = Math.max(...ranked.map(demandScore), 1);
  const today = new Date();
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    const count = products.length === 0 ? 0 : 14 + (hashString(`${key}:${products.map((product) => product.id).join("|")}`) % 46);
    return { label: WEEKDAYS[date.getDay()], count };
  });
  const weekPeak = Math.max(...week.map((day) => day.count), 1);
  const weekTotal = week.reduce((sum, day) => sum + day.count, 0);
  const live = products.filter((product) => isProductLive(product)).length;
  const physical = products.filter((product) => product.kind === "physical").length;
  const onOffer = products.filter((product) => Boolean(product.offer)).length;
  const ratings = products.map((product) => product.detail?.reviewAverage || product.rating).filter((value) => value > 0);
  const rating =
    ratings.length === 0 ? "—" : (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1);

  return (
    <section className="col-insights" aria-label="Collection sample stats">
      <div className="col-insights__stats">
        <div>
          <span>Listed</span>
          <strong>{products.length}</strong>
          <small>{live} live</small>
        </div>
        <div>
          <span>Sample interest</span>
          <strong>{weekTotal}</strong>
          <small>Last 7 days</small>
        </div>
        <div>
          <span>Physical</span>
          <strong>{physical}</strong>
          <small>{products.length - physical} digital</small>
        </div>
        <div>
          <span>On offer</span>
          <strong>{onOffer}</strong>
          <small>Rating {rating}</small>
        </div>
      </div>
      <div className="col-insights__charts">
        <article className="col-chart">
          <header>
            <h2>In demand</h2>
            <p>Sample ranking of which products fans would open first.</p>
          </header>
          {ranked.length === 0 ? (
            <p className="admin-empty">Add a product to see a sample demand chart.</p>
          ) : (
            <ul className="col-bars" aria-label="Sample product demand">
              {ranked.map((product) => {
                const score = demandScore(product);
                return (
                  <li key={product.id}>
                    <span>{product.name || "Untitled"}</span>
                    <i>
                      <b style={{ width: `${Math.max((score / peak) * 100, 8)}%` }} />
                    </i>
                    <strong>{score}</strong>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
        <article className="col-chart">
          <header>
            <h2>Interest this week</h2>
            <p>Sample views across the collection.</p>
          </header>
          <div className="col-week" role="img" aria-label={`Sample interest this week, ${weekTotal} in total.`}>
            {week.map((day) => (
              <div key={day.label}>
                <i style={{ height: day.count === 0 ? "0%" : `${Math.max((day.count / weekPeak) * 100, 12)}%` }} />
                <small>{day.label}</small>
              </div>
            ))}
          </div>
        </article>
      </div>
      <p className="studio-note">These charts use sample numbers so you can see the layout. They are not live sales.</p>
    </section>
  );
}

export function CollectionBoard({
  config,
  previewHref,
  filter,
  view,
  section,
}: {
  config: SellerCollectionConfig;
  previewHref: string;
  filter: FilterId;
  view: ViewId;
  section: "products" | "storefront";
}) {
  if (section === "storefront") return <StorefrontEditor config={config} />;

  const counts = {
    all: config.products.length,
    live: config.products.filter((product) => matches(product, "live")).length,
    draft: config.products.filter((product) => matches(product, "draft")).length,
    paused: config.products.filter((product) => matches(product, "paused")).length,
  };
  const products = config.products.filter((product) => matches(product, filter));
  const filters: Array<{ id: FilterId; label: string }> = [
    { id: "all", label: "All" },
    { id: "live", label: "Live" },
    { id: "draft", label: "In progress" },
    { id: "paused", label: "Paused" },
  ];

  return (
    <>
      <div className="admin-pagehead">
        <div>
          <p className="admin-kicker">Collection</p>
          <h1>Your products</h1>
          <p>
            {config.enabled
              ? "This collection is showing on your profile."
              : "This collection is hidden from your profile."}{" "}
            Open a product to edit it, or add one.
          </p>
        </div>
        <div className="studio-page-actions">
          {previewHref ? (
            <a className="admin-btn admin-btn--subtle" href={previewHref} target="_blank" rel="noreferrer">
              Preview
            </a>
          ) : null}
          <a className="admin-btn admin-btn--subtle" href="/seller-pro/collection?section=storefront">
            Storefront
          </a>
          <a className="admin-btn" href="/seller-pro/collection/products/new">
            New product
          </a>
        </div>
      </div>
      <CollectionInsights products={config.products} />
      <div className="studio-library-bar">
        <div className="admin-stats">
          {filters.map((item) => (
            <a
              key={item.id}
              className={filter === item.id ? "admin-stat is-active" : "admin-stat"}
              href={libraryHref(item.id, view)}
            >
              <strong>{counts[item.id]}</strong> {item.label}
            </a>
          ))}
        </div>
        <div className="studio-view" role="group" aria-label="Product layout">
          <a className={view === "tiles" ? "is-active" : undefined} href={libraryHref(filter, "tiles")}>
            Tiles
          </a>
          <a className={view === "list" ? "is-active" : undefined} href={libraryHref(filter, "list")}>
            List
          </a>
        </div>
      </div>
      {products.length === 0 ? (
        <div className="admin-panel">
          <p className="admin-empty">
            {config.products.length === 0
              ? "No products yet. Add one with a name, price, description, and photo, then set it to Live."
              : "Nothing in this view."}
          </p>
        </div>
      ) : view === "tiles" ? (
        <div className="studio-library studio-library--products">
          {products.map((product) => (
            <a key={product.id} className="studio-card" href={`/seller-pro/collection/products/${product.id}`}>
              <span className="studio-card__media">
                {product.image ? <img src={product.image} alt="" /> : product.name.slice(0, 1) || "P"}
              </span>
              <span className="studio-card__body">
                <strong>{product.name || "Untitled"}</strong>
                <span className="admin-meta">
                  {product.kind === "digital" ? "Digital" : "Physical"}
                  {product.price ? ` · ${product.price}` : ""}
                </span>
                <span className="studio-card__spark" aria-hidden="true">
                  {spark(product).map((height, index) => (
                    <i key={index} style={{ height: `${height}%` }} />
                  ))}
                </span>
                <span className={tone(product)}>{label(product)}</span>
              </span>
            </a>
          ))}
        </div>
      ) : (
        <div className="admin-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <a href={`/seller-pro/collection/products/${product.id}`}>
                      {product.image ? <img className="studio-row-thumb" src={product.image} alt="" /> : null}
                      {product.name || "Untitled"}
                      <small className="admin-meta">{product.kind === "digital" ? "Digital" : "Physical"}</small>
                    </a>
                  </td>
                  <td>{product.price || "—"}</td>
                  <td>
                    <span className={tone(product)}>{label(product)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
