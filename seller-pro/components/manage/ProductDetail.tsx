import { getProductReadiness } from "@/lib/seller/collection-helpers";
import type { CollectionProduct } from "@/types/feed/collection";
import { ProductMenu } from "./ProductMenu";

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function soldCount(product: CollectionProduct) {
  const match = (product.soldLabel || "").match(/(\d[\d,]*)/);
  if (!match) return null;
  return Number(match[1].replace(/,/g, "")) || 0;
}

function priceAmount(price: string) {
  const match = price.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  return Number(match[1]);
}

function statusLabel(product: CollectionProduct) {
  const status = getProductReadiness(product).status;
  if (status === "ready") return "Live";
  if (status === "needs_setup") return "Finish setup";
  if (status === "draft") return "Draft";
  return "Paused";
}

export function ProductDetail({ product }: { product: CollectionProduct }) {
  const orders = soldCount(product) ?? 8 + (hashString(`orders:${product.id}`) % 40);
  const ordersAreSample = soldCount(product) === null;
  const views = 120 + (hashString(`views:${product.id}`) % 860);
  const added = Math.max(orders, Math.round(views * (0.08 + (hashString(`bag:${product.id}`) % 12) / 100)));
  const refunds = Math.min(orders, hashString(`refund:${product.id}`) % 4);
  const conversion = views === 0 ? 0 : Math.round((orders / views) * 1000) / 10;
  const amount = priceAmount(product.price);
  const revenue = amount === null ? null : amount * orders;
  const rating = product.detail?.reviewAverage || product.rating;
  const reviews = product.detail?.reviewCount ?? product.detail?.reviews?.length ?? 0;
  const days = Array.from({ length: 14 }, (_, index) => {
    const count = hashString(`day:${product.id}:${index}`) % 9;
    return { day: index + 1, count };
  });
  const peak = Math.max(...days.map((day) => day.count), 1);
  const attention = [
    { label: "Viewed", value: views, color: "#1558c0" },
    { label: "Added", value: added, color: "#f5c56b" },
    { label: "Ordered", value: orders, color: "#216e4e" },
    { label: "Refunded", value: refunds, color: "#ae2e24" },
  ];
  const attentionPeak = Math.max(...attention.map((item) => item.value), 1);
  const delivery = product.detail?.delivery;
  const editHref = `/seller-pro/collection/products/${encodeURIComponent(product.id)}/edit`;

  return (
    <article className="product-detail">
      <div className="admin-pagehead">
        <div>
          <p className="admin-kicker">Collection</p>
          <h1>{product.name || "Untitled"}</h1>
          <p>
            {product.kind === "digital" ? "Digital" : "Physical"}
            {product.price ? ` · ${product.price}` : ""}
            {product.compareAtPrice ? ` · was ${product.compareAtPrice}` : ""}
          </p>
        </div>
        <div className="studio-page-actions">
          <span className="admin-lozenge">{statusLabel(product)}</span>
          <ProductMenu editHref={editHref} />
          <a className="admin-btn admin-btn--subtle" href="/seller-pro/collection">
            All products
          </a>
        </div>
      </div>

      <div className="product-detail__hero">
        <div className="product-detail__photo">
          {product.image ? <img src={product.image} alt={product.image_alt || ""} /> : <span>{product.name.slice(0, 1) || "P"}</span>}
        </div>
        <div>
          <p>{product.description || "No description yet."}</p>
          {product.offer?.badge || product.offer?.detail ? (
            <p className="product-detail__offer">
              <strong>{product.offer.badge || "Offer"}</strong>
              {product.offer.detail ? ` ${product.offer.detail}` : ""}
              {product.offer.discountLabel ? ` · ${product.offer.discountLabel}` : ""}
            </p>
          ) : null}
          {product.detail?.headline && product.detail.headline !== product.name ? <p>{product.detail.headline}</p> : null}
        </div>
      </div>

      <section className="product-detail__stats" aria-label="Product statistics">
        <div>
          <span>Orders</span>
          <strong>{orders}</strong>
          <small>{ordersAreSample ? "Sample, no sold label yet" : product.soldLabel}</small>
        </div>
        <div>
          <span>Page views</span>
          <strong>{views}</strong>
          <small>Sample</small>
        </div>
        <div>
          <span>Conversion</span>
          <strong>{conversion}%</strong>
          <small>Orders from views</small>
        </div>
        <div>
          <span>Revenue</span>
          <strong>{revenue === null ? "—" : revenue.toLocaleString("en-US", { maximumFractionDigits: 0 })}</strong>
          <small>{amount === null ? "Add a price" : "Price times orders"}</small>
        </div>
        <div>
          <span>Rating</span>
          <strong>{rating > 0 ? rating.toFixed(1) : "—"}</strong>
          <small>{reviews === 1 ? "1 review" : `${reviews} reviews`}</small>
        </div>
        <div>
          <span>Refunds</span>
          <strong>{refunds}</strong>
          <small>Sample</small>
        </div>
      </section>

      <section className="product-detail__charts" aria-label="Product charts">
        <article>
          <header>
            <h2>Orders over 14 days</h2>
            <p>A sample of daily orders for this product.</p>
          </header>
          <div className="product-detail__days" role="img" aria-label={`Sample orders over 14 days. Peak is ${peak}.`}>
            {days.map((day) => (
              <div key={day.day}>
                <i style={{ height: day.count === 0 ? "8%" : `${Math.max((day.count / peak) * 100, 12)}%` }} />
                <small>{day.day}</small>
              </div>
            ))}
          </div>
        </article>
        <article>
          <header>
            <h2>Where attention went</h2>
            <p>Sample views, adds, orders, and refunds.</p>
          </header>
          <ul className="product-detail__attention">
            {attention.map((item) => (
              <li key={item.label}>
                <span>{item.label}</span>
                <i>
                  <b style={{ width: `${Math.max((item.value / attentionPeak) * 100, 6)}%`, background: item.color }} />
                </i>
                <strong>{item.value}</strong>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="product-detail__facts">
        <h2>Product facts</h2>
        <dl>
          <div>
            <dt>Kind</dt>
            <dd>{product.kind === "digital" ? "Digital" : "Physical"}</dd>
          </div>
          <div>
            <dt>Colours</dt>
            <dd>{product.detail?.colors?.length ? product.detail.colors.map((color) => color.label).join(", ") : "None set"}</dd>
          </div>
          <div>
            <dt>Sizes</dt>
            <dd>{product.detail?.sizes?.length ? product.detail.sizes.map((size) => size.label).join(", ") : "None set"}</dd>
          </div>
          <div>
            <dt>Ships from</dt>
            <dd>{delivery?.location || "Not set"}</dd>
          </div>
          <div>
            <dt>Returns</dt>
            <dd>{delivery?.returns || "Not set"}</dd>
          </div>
          <div>
            <dt>Warranty</dt>
            <dd>{delivery?.warranty || "Not set"}</dd>
          </div>
        </dl>
      </section>
    </article>
  );
}
