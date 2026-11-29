"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createEmptyProduct,
  defaultProductDetail,
  productHasCoreFields,
  slugifyProductKey,
  type SellerCollectionConfig,
} from "@/lib/seller/collection-helpers";
import type {
  CollectionProduct,
  CollectionProductColor,
  CollectionProductDetail,
  CollectionProductGalleryImage,
  CollectionProductKind,
  CollectionProductSize,
} from "@/types/feed/collection";
import { readApiError } from "./api";
import { ImageField } from "./ImageField";

type Visibility = "draft" | "live" | "paused";

function visibilityOf(product: CollectionProduct): Visibility {
  if (product.active === false) return "paused";
  if (product.published === true) return "live";
  return "draft";
}

function withDetail(product: CollectionProduct): CollectionProduct {
  const base = defaultProductDetail(product.name);
  return {
    ...product,
    detail: {
      ...base,
      ...(product.detail ?? {}),
      gallery: product.detail?.gallery ?? [],
      colors: product.detail?.colors ?? [],
      sizes: product.detail?.sizes ?? [],
      delivery: { ...base.delivery, ...(product.detail?.delivery ?? {}) },
    },
  };
}

export function ProductEditor({
  config,
  product,
}: {
  config: SellerCollectionConfig;
  product: CollectionProduct | null;
}) {
  const router = useRouter();
  const creating = product === null;
  const [draft, setDraft] = useState<CollectionProduct>(() =>
    withDetail(product ?? createEmptyProduct("", new Set())),
  );
  const [visibility, setVisibility] = useState<Visibility>(product ? visibilityOf(product) : "draft");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const detail = draft.detail ?? defaultProductDetail(draft.name);
  const gallery = detail.gallery ?? [];
  const colors = detail.colors ?? [];
  const sizes = detail.sizes ?? [];
  const delivery = detail.delivery;

  function patch(next: Partial<CollectionProduct>) {
    setDraft((current) => ({ ...current, ...next }));
  }

  function patchDetail(next: Partial<CollectionProductDetail>) {
    setDraft((current) => {
      const base = defaultProductDetail(current.name);
      return {
        ...current,
        detail: {
          ...base,
          ...(current.detail ?? {}),
          ...next,
          delivery: { ...base.delivery, ...(current.detail?.delivery ?? {}), ...(next.delivery ?? {}) },
        },
      };
    });
  }

  async function saveConfig(products: CollectionProduct[], nextId?: string) {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch("/api/seller/collection", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: config.enabled,
          title: config.title,
          subtitle: config.subtitle,
          products,
        }),
      });
      if (!response.ok) {
        setError(await readApiError(response, "Unable to save this product."));
        return false;
      }
      if (creating && nextId) {
        router.push(`/seller-pro/collection/products/${nextId}`);
      } else if (!nextId && products.every((item) => item.id !== product?.id)) {
        router.push("/seller-pro/collection");
      } else if (product) {
        router.push(`/seller-pro/collection/products/${encodeURIComponent(product.id)}`);
      } else {
        setSaved(true);
      }
      router.refresh();
      return true;
    } catch {
      setError("Unable to save this product.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  function buildProduct(): CollectionProduct | null {
    const trimmed = draft.name.trim();
    if (!trimmed) {
      setError("Add a product name.");
      return null;
    }
    const used = new Set(config.products.filter((item) => item.id !== product?.id).map((item) => item.id));
    const id = product?.id ?? slugifyProductKey(trimmed, used);
    const badge = draft.offer?.badge.trim() ?? "";
    const offerDetail = draft.offer?.detail.trim() ?? "";
    const discount = draft.offer?.discountLabel?.trim() ?? "";
    const next: CollectionProduct = {
      ...draft,
      id,
      name: trimmed,
      price: draft.price.trim(),
      compareAtPrice: draft.compareAtPrice?.trim() || undefined,
      ctaLabel: draft.ctaLabel?.trim() || undefined,
      description: draft.description.trim(),
      image: draft.image.trim(),
      image_alt: draft.image_alt.trim() || trimmed,
      soldLabel: draft.soldLabel.trim() || "0 sold",
      rating: Number.isFinite(draft.rating) ? draft.rating : 0,
      active: visibility !== "paused",
      published: visibility === "live",
      offer: badge || offerDetail || discount ? { badge, detail: offerDetail, discountLabel: discount || undefined } : undefined,
      detail: {
        ...defaultProductDetail(trimmed),
        ...detail,
        headline: detail.headline.trim() || trimmed,
        longDescription: detail.longDescription.trim(),
        gallery,
        colors,
        sizes,
        delivery,
      },
    };
    if (visibility === "live" && !productHasCoreFields(next)) {
      setError("A live product needs a name, price, description, and photo.");
      return null;
    }
    return next;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next = buildProduct();
    if (!next) return;
    const products = product
      ? config.products.map((item) => (item.id === product.id ? next : item))
      : [...config.products, next];
    void saveConfig(products, next.id);
  }

  function removeProduct() {
    if (!product) return;
    if (!window.confirm(`Remove ${product.name || "this product"}? Fans will no longer see it.`)) return;
    void saveConfig(config.products.filter((item) => item.id !== product.id));
  }

  function setKind(kind: CollectionProductKind) {
    patch({ kind });
  }

  return (
    <>
      <div className="admin-pagehead">
        <div>
          <p className="admin-kicker">Collection</p>
          <h1>{creating ? "New product" : `Edit ${draft.name.trim() || "product"}`}</h1>
          <p>Every field fans can see on this product, plus whether it is live.</p>
        </div>
        <div className="studio-page-actions">
          {product ? (
            <a className="admin-btn admin-btn--subtle" href={`/seller-pro/collection/products/${encodeURIComponent(product.id)}`}>
              Back to product
            </a>
          ) : null}
          <a className="admin-btn admin-btn--subtle" href="/seller-pro/collection">
            All products
          </a>
        </div>
      </div>
      {error ? <p className="admin-banner admin-banner--err">{error}</p> : null}
      {saved ? <p className="admin-banner admin-banner--ok">Saved.</p> : null}
      <form className="studio-form product-edit" onSubmit={handleSubmit}>
        <div className="product-edit__grid">
          <label className="admin-field">
            Name
            <input value={draft.name} onChange={(event) => patch({ name: event.target.value, image_alt: draft.image_alt || event.target.value })} placeholder="Midnight hoodie" />
          </label>
          <label className="admin-field">
            Button label
            <input value={draft.ctaLabel ?? ""} onChange={(event) => patch({ ctaLabel: event.target.value })} placeholder="Add to bag" />
          </label>
        </div>
        <p className="admin-field">
          What kind of product is this?
          <span className="studio-choice" role="group" aria-label="Product kind">
            <button type="button" className={draft.kind === "physical" ? "is-active" : undefined} onClick={() => setKind("physical")}>
              <strong>Physical</strong>
              <span>Ships to the fan</span>
            </button>
            <button type="button" className={draft.kind === "digital" ? "is-active" : undefined} onClick={() => setKind("digital")}>
              <strong>Digital</strong>
              <span>Delivered online</span>
            </button>
          </span>
        </p>
        <div className="product-edit__grid">
          <label className="admin-field">
            Price
            <input value={draft.price} onChange={(event) => patch({ price: event.target.value })} placeholder="$24" />
            <small>Shown exactly as you type it.</small>
          </label>
          <label className="admin-field">
            Compare-at price
            <input value={draft.compareAtPrice ?? ""} onChange={(event) => patch({ compareAtPrice: event.target.value })} placeholder="Optional" />
            <small>A crossed-out price beside the real one.</small>
          </label>
          <label className="admin-field">
            Sold label
            <input value={draft.soldLabel} onChange={(event) => patch({ soldLabel: event.target.value })} placeholder="0 sold" />
          </label>
          <label className="admin-field">
            Rating
            <input
              type="number"
              min={0}
              max={5}
              step={0.1}
              value={Number.isFinite(draft.rating) ? draft.rating : 0}
              onChange={(event) => patch({ rating: Number(event.target.value) })}
            />
          </label>
        </div>
        <label className="admin-field">
          Short description
          <textarea value={draft.description} onChange={(event) => patch({ description: event.target.value })} placeholder="What the fan is buying." />
        </label>
        <label className="admin-field">
          Photo description
          <input value={draft.image_alt} onChange={(event) => patch({ image_alt: event.target.value })} placeholder="What the photo shows" />
        </label>
        <ImageField label="Photo" hint="JPG, PNG, WebP, or GIF." value={draft.image} onChange={(image) => patch({ image })} />
        <p className="admin-field">
          Who can see it?
          <span className="studio-choice" role="group" aria-label="Visibility">
            <button type="button" className={visibility === "draft" ? "is-active" : undefined} onClick={() => setVisibility("draft")}>
              <strong>Draft</strong>
              <span>Saved, hidden from fans</span>
            </button>
            <button type="button" className={visibility === "live" ? "is-active" : undefined} onClick={() => setVisibility("live")}>
              <strong>Live</strong>
              <span>Fans can buy it</span>
            </button>
            <button type="button" className={visibility === "paused" ? "is-active" : undefined} onClick={() => setVisibility("paused")}>
              <strong>Paused</strong>
              <span>Hidden until you bring it back</span>
            </button>
          </span>
        </p>

        <section className="product-edit__block">
          <h2>Offer</h2>
          <div className="product-edit__grid">
            <label className="admin-field">
              Badge
              <input
                value={draft.offer?.badge ?? ""}
                onChange={(event) => patch({ offer: { badge: event.target.value, detail: draft.offer?.detail ?? "", discountLabel: draft.offer?.discountLabel } })}
                placeholder="Limited edition"
              />
            </label>
            <label className="admin-field">
              Detail
              <input
                value={draft.offer?.detail ?? ""}
                onChange={(event) => patch({ offer: { badge: draft.offer?.badge ?? "", detail: event.target.value, discountLabel: draft.offer?.discountLabel } })}
                placeholder="Pre-order open"
              />
            </label>
            <label className="admin-field">
              Discount
              <input
                value={draft.offer?.discountLabel ?? ""}
                onChange={(event) => patch({ offer: { badge: draft.offer?.badge ?? "", detail: draft.offer?.detail ?? "", discountLabel: event.target.value } })}
                placeholder="-17%"
              />
            </label>
          </div>
        </section>

        <section className="product-edit__block">
          <h2>Product page</h2>
          <label className="admin-field">
            Headline
            <input value={detail.headline} onChange={(event) => patchDetail({ headline: event.target.value })} />
          </label>
          <label className="admin-field">
            Long description
            <textarea value={detail.longDescription} onChange={(event) => patchDetail({ longDescription: event.target.value })} placeholder="The fuller story on the product page." />
          </label>
        </section>

        <section className="product-edit__block">
          <div className="product-edit__head">
            <h2>Gallery</h2>
            <button
              type="button"
              className="admin-btn admin-btn--subtle"
              onClick={() => {
                const next: CollectionProductGalleryImage = { src: "", alt: `${draft.name || "Product"} gallery` };
                patchDetail({ gallery: [...gallery, next] });
              }}
            >
              Add image
            </button>
          </div>
          {gallery.map((item, index) => (
            <div key={`gallery-${index}`} className="product-edit__row">
              <ImageField
                label={`Gallery image ${index + 1}`}
                hint="Extra photo on the product page."
                value={item.src}
                onChange={(url) => patchDetail({ gallery: gallery.map((entry, entryIndex) => (entryIndex === index ? { ...entry, src: url } : entry)) })}
              />
              <label className="admin-field">
                Alt text
                <input
                  value={item.alt}
                  onChange={(event) =>
                    patchDetail({ gallery: gallery.map((entry, entryIndex) => (entryIndex === index ? { ...entry, alt: event.target.value } : entry)) })
                  }
                />
              </label>
              <button type="button" className="admin-btn admin-btn--danger" onClick={() => patchDetail({ gallery: gallery.filter((_, entryIndex) => entryIndex !== index) })}>
                Remove image
              </button>
            </div>
          ))}
        </section>

        {draft.kind === "physical" ? (
          <>
            <section className="product-edit__block">
              <div className="product-edit__head">
                <h2>Sizes</h2>
                <button
                  type="button"
                  className="admin-btn admin-btn--subtle"
                  onClick={() => {
                    const id = `size-${sizes.length + 1}`;
                    const next: CollectionProductSize = { id, label: "", hint: "" };
                    patchDetail({ sizes: [...sizes, next], defaultSizeId: detail.defaultSizeId || id });
                  }}
                >
                  Add size
                </button>
              </div>
              {sizes.map((size, index) => (
                <div key={size.id} className="product-edit__grid">
                  <label className="admin-field">
                    Size
                    <input
                      value={size.label}
                      placeholder="M"
                      onChange={(event) => patchDetail({ sizes: sizes.map((entry, entryIndex) => (entryIndex === index ? { ...entry, label: event.target.value } : entry)) })}
                    />
                  </label>
                  <label className="admin-field">
                    Hint
                    <input
                      value={size.hint}
                      placeholder="Fits 54–63 kg"
                      onChange={(event) => patchDetail({ sizes: sizes.map((entry, entryIndex) => (entryIndex === index ? { ...entry, hint: event.target.value } : entry)) })}
                    />
                  </label>
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger"
                    onClick={() => {
                      const next = sizes.filter((_, entryIndex) => entryIndex !== index);
                      patchDetail({ sizes: next, defaultSizeId: detail.defaultSizeId === size.id ? next[0]?.id || "" : detail.defaultSizeId });
                    }}
                  >
                    Remove size
                  </button>
                </div>
              ))}
            </section>

            <section className="product-edit__block">
              <div className="product-edit__head">
                <h2>Colours</h2>
                <button
                  type="button"
                  className="admin-btn admin-btn--subtle"
                  onClick={() => {
                    const id = `color-${colors.length + 1}`;
                    const next: CollectionProductColor = { id, label: "", swatch: "#cccccc", image: draft.image || "" };
                    patchDetail({ colors: [...colors, next], defaultColorId: detail.defaultColorId || id });
                  }}
                >
                  Add colour
                </button>
              </div>
              {colors.map((color, index) => (
                <div key={color.id} className="product-edit__grid">
                  <label className="admin-field">
                    Colour
                    <input
                      value={color.label}
                      placeholder="Olive"
                      onChange={(event) => patchDetail({ colors: colors.map((entry, entryIndex) => (entryIndex === index ? { ...entry, label: event.target.value } : entry)) })}
                    />
                  </label>
                  <label className="admin-field">
                    Swatch
                    <input
                      value={color.swatch}
                      placeholder="#5f6b4e"
                      onChange={(event) => patchDetail({ colors: colors.map((entry, entryIndex) => (entryIndex === index ? { ...entry, swatch: event.target.value } : entry)) })}
                    />
                  </label>
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger"
                    onClick={() => {
                      const next = colors.filter((_, entryIndex) => entryIndex !== index);
                      patchDetail({ colors: next, defaultColorId: detail.defaultColorId === color.id ? next[0]?.id || "" : detail.defaultColorId });
                    }}
                  >
                    Remove colour
                  </button>
                </div>
              ))}
            </section>

            <section className="product-edit__block">
              <h2>Delivery</h2>
              <div className="product-edit__grid">
                <label className="admin-field">
                  Ships from
                  <input value={delivery.location} onChange={(event) => patchDetail({ delivery: { ...delivery, location: event.target.value } })} />
                </label>
                <label className="admin-field">
                  Standard fee
                  <input value={delivery.standardFee} onChange={(event) => patchDetail({ delivery: { ...delivery, standardFee: event.target.value } })} />
                </label>
                <label className="admin-field">
                  Returns
                  <input value={delivery.returns} onChange={(event) => patchDetail({ delivery: { ...delivery, returns: event.target.value } })} />
                </label>
                <label className="admin-field">
                  Warranty
                  <input value={delivery.warranty} onChange={(event) => patchDetail({ delivery: { ...delivery, warranty: event.target.value } })} />
                </label>
              </div>
              <label className="admin-check">
                <input type="checkbox" checked={delivery.cod} onChange={(event) => patchDetail({ delivery: { ...delivery, cod: event.target.checked } })} />
                Cash on delivery
              </label>
            </section>
          </>
        ) : null}

        <div className="admin-actions">
          <button className="admin-btn" type="submit" disabled={saving}>
            {saving ? "Saving…" : creating ? "Create product" : "Save product"}
          </button>
          {product ? (
            <button className="admin-btn admin-btn--danger" type="button" disabled={saving} onClick={removeProduct}>
              Remove
            </button>
          ) : null}
        </div>
      </form>
    </>
  );
}
