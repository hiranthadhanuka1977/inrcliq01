"use client";

import { useId, useRef, type ReactNode } from "react";
import { HelpTip } from "@/components/seller/HelpTip";
import { SellerImageUploadField } from "@/components/seller/SellerImageUploadField";
import {
  defaultProductDetail,
  productHasCoreFields,
} from "@/lib/seller/collection-helpers";
import type {
  CollectionProduct,
  CollectionProductColor,
  CollectionProductGalleryImage,
  CollectionProductSize,
} from "@/types/feed/collection";

type SellerProductFormProps = {
  product: CollectionProduct;
  onChange: (product: CollectionProduct) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
  /** Create keeps optional groups closed. Edit opens a group that already has content. */
  mode?: "create" | "edit";
};

function LabeledField({
  label,
  tip,
  children,
}: {
  label: string;
  tip: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <span className="field-label seller-field-label">
        <label htmlFor={id}>{label}</label>
        <HelpTip label={label} text={tip} />
      </span>
      {children(id)}
    </div>
  );
}

function FoldIcon({ name }: { name: "basics" | "offer" | "page" | "gallery" | "options" | "delivery" }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "basics") {
    return (
      <svg {...common}>
        <path d="M21 8 12 3 3 8l9 5 9-5z" />
        <path d="M3 8v8l9 5 9-5V8" />
        <path d="M12 13v8" />
      </svg>
    );
  }
  if (name === "offer") {
    return (
      <svg {...common}>
        <path d="M20.59 13.41 13.42 20.6a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <circle cx="7" cy="7" r="1.25" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === "page") {
    return (
      <svg {...common}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M8 13h8" />
        <path d="M8 17h5" />
      </svg>
    );
  }
  if (name === "gallery") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10" r="1.5" />
        <path d="m21 15-5-5L5 19" />
      </svg>
    );
  }
  if (name === "options") {
    return (
      <svg {...common}>
        <circle cx="7" cy="8" r="3" />
        <circle cx="16.5" cy="9.5" r="2.5" />
        <circle cx="14" cy="16.5" r="3" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M3 7h11v8H3z" />
      <path d="M14 10h4l3 3v2h-7" />
      <circle cx="7" cy="17.5" r="1.5" />
      <circle cx="17" cy="17.5" r="1.5" />
    </svg>
  );
}

function ProductFold({
  title,
  hint,
  tip,
  icon,
  defaultOpen = false,
  children,
}: {
  title: string;
  hint: string;
  tip: string;
  icon: "basics" | "offer" | "page" | "gallery" | "options" | "delivery";
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const ready = useRef(false);

  return (
    <details
      className="seller-product-fold"
      ref={(node) => {
        if (!node || ready.current) return;
        node.open = defaultOpen;
        ready.current = true;
      }}
    >
      <summary className="seller-product-fold__summary">
        <span className="seller-product-fold__copy">
          <span className="seller-product-fold__title seller-field-label">
            <span className="seller-product-fold__icon">
              <FoldIcon name={icon} />
            </span>
            {title}
            <HelpTip label={title} text={tip} />
          </span>
          <span className="seller-product-fold__hint">{hint}</span>
        </span>
        <svg
          className="seller-product-fold__chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="seller-product-fold__body">{children}</div>
    </details>
  );
}

function updateDetail(
  product: CollectionProduct,
  patch: Partial<NonNullable<CollectionProduct["detail"]>>,
): CollectionProduct {
  const detail = {
    ...defaultProductDetail(product.name),
    ...(product.detail ?? {}),
    ...patch,
  };
  return { ...product, detail };
}

export function SellerProductForm({
  product,
  onChange,
  onError,
  disabled = false,
  mode = "edit",
}: SellerProductFormProps) {
  const detail = product.detail ?? defaultProductDetail(product.name);
  const gallery = detail.gallery ?? [];
  const colors = detail.colors ?? [];
  const sizes = detail.sizes ?? [];
  const delivery = detail.delivery;
  const creating = mode === "create";
  const offerOpen =
    !creating &&
    Boolean(
      product.compareAtPrice?.trim() ||
        product.offer?.badge?.trim() ||
        product.offer?.detail?.trim() ||
        product.offer?.discountLabel?.trim(),
    );
  const pageOpen =
    !creating &&
    Boolean(
      detail.longDescription.trim() ||
        product.ctaLabel?.trim() ||
        (product.image_alt.trim() && product.image_alt.trim() !== product.name.trim()) ||
        (detail.headline.trim() && !detail.headline.includes("add a short headline")),
    );
  const galleryOpen = gallery.some((item) => item.src.trim());
  const optionsOpen = sizes.length > 0 || colors.length > 0;
  const deliveryOpen =
    !creating &&
    Boolean(
      delivery.location.trim() ||
        delivery.standardFee.trim() ||
        delivery.returns.trim() ||
        delivery.warranty.trim() ||
        delivery.cod,
    );

  return (
    <div className="seller-requests-form">
      <section className="seller-product-basics" aria-labelledby="product-basics-title">
        <div className="seller-product-basics__head">
          <h2 className="seller-product-basics__title seller-field-label" id="product-basics-title">
            <span className="seller-product-fold__icon">
              <FoldIcon name="basics" />
            </span>
            Basics
          </h2>
          <p className="seller-product-basics__hint">
            Name, price, a short description, and a photo. These are enough to save a draft.
          </p>
        </div>
      <div className="seller-form-grid">
        <LabeledField
          label="Product name"
          tip="The name shoppers see on your collection and product page. Use the product itself, such as Mumbai Marathon Tee."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              value={product.name}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...product,
                  name: event.target.value,
                  image_alt: product.image_alt || event.target.value,
                })
              }
              placeholder="Mumbai Marathon Tee"
            />
          )}
        </LabeledField>
        <LabeledField
          label="Kind"
          tip="Physical products can be shipped and can include sizes, colors, and delivery. Digital products are delivered online and hide those options."
        >
          {(id) => (
            <select
              id={id}
              className="input"
              value={product.kind}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...product,
                  kind: event.target.value === "digital" ? "digital" : "physical",
                })
              }
            >
              <option value="physical">Physical</option>
              <option value="digital">Digital</option>
            </select>
          )}
        </LabeledField>
        <LabeledField
          label="Price"
          tip="What shoppers pay. Include the currency symbol, for example $32."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              value={product.price}
              disabled={disabled}
              onChange={(event) => onChange({ ...product, price: event.target.value })}
            placeholder="$32"
          />
          )}
        </LabeledField>
      </div>

      <LabeledField
        label="Short description"
        tip="The summary on the collection card. One or two sentences is enough."
      >
        {(id) => (
          <textarea
            id={id}
            className="input seller-textarea"
            rows={3}
            value={product.description}
            disabled={disabled}
            onChange={(event) => onChange({ ...product, description: event.target.value })}
          />
        )}
      </LabeledField>

      <SellerImageUploadField
        label="Main product image"
        hint="Shown on the collection grid and product page."
        tip="The photo on the collection grid and at the top of the product page. Use JPG, PNG, WebP, or GIF, up to 5MB."
        value={product.image}
        required
        aspect="square"
        disabled={disabled}
        onChange={(url) => onChange({ ...product, image: url })}
        onError={onError}
      />

      <div className="seller-toggle">
        <span>
          <strong className="seller-toggle__label-row">
            Publish product
            <HelpTip
              label="Publish product"
              text="Turn this on to show the product in your store. It stays a draft until it has a name, price, description, and image. Archived products stay hidden until you restore them."
            />
          </strong>
          <span className="seller-toggle__hint">
            {product.archived
              ? "This product is archived. Use the menu to make it live or a draft."
              : `Drafts stay hidden until published${productHasCoreFields(product) ? "" : " (needs name, price, description, and image)"}.`}
          </span>
        </span>
        <label className={`toggle-switch${disabled || product.archived ? " is-disabled" : ""}`}>
          <input
            type="checkbox"
            checked={!product.archived && product.published === true}
            disabled={disabled || product.archived === true}
            onChange={(event) => onChange({ ...product, published: event.target.checked })}
          />
          <span className="toggle-switch__track" aria-hidden="true">
            <span className="toggle-switch__thumb" />
          </span>
        </label>
      </div>
      </section>

      <ProductFold
        title="Offer"
        icon="offer"
        hint="Optional. A crossed-out price or a badge on the card."
        tip="Use this when the product is on sale or you want a short label such as Limited Edition."
        defaultOpen={offerOpen}
      >
      <div className="seller-form-grid">
        <LabeledField
          label="Compare-at price"
          tip="The earlier price, shown crossed out beside the selling price. Leave it blank when you are not showing a saving."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              value={product.compareAtPrice ?? ""}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...product,
                  compareAtPrice: event.target.value || undefined,
                })
              }
              placeholder="$38"
            />
          )}
        </LabeledField>
        <LabeledField
          label="Offer badge"
          tip="A short label on the card, such as Limited Edition. Leave it blank when there is no offer."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              value={product.offer?.badge ?? ""}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...product,
                  offer: {
                    badge: event.target.value,
                    detail: product.offer?.detail ?? "",
                    discountLabel: product.offer?.discountLabel,
                  },
                })
              }
              placeholder="Limited Edition"
            />
          )}
        </LabeledField>
        <LabeledField
          label="Offer detail"
          tip="A second line under the badge, such as Pre-order open."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              value={product.offer?.detail ?? ""}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...product,
                  offer: {
                    badge: product.offer?.badge ?? "",
                    detail: event.target.value,
                    discountLabel: product.offer?.discountLabel,
                  },
                })
              }
              placeholder="Pre-order open"
            />
          )}
        </LabeledField>
        <LabeledField
          label="Discount label"
          tip="The saving shown on the card, such as -17%."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              value={product.offer?.discountLabel ?? ""}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...product,
                  offer: {
                    badge: product.offer?.badge ?? "",
                    detail: product.offer?.detail ?? "",
                    discountLabel: event.target.value || undefined,
                  },
                })
              }
              placeholder="-17%"
            />
          )}
        </LabeledField>
      </div>
      </ProductFold>

      <ProductFold
        title="Product page"
        icon="page"
        hint="Optional. The longer story shoppers read after they open the product."
        tip="Headline, description, the buy button, and a description of the main photo."
        defaultOpen={pageOpen}
      >
      <LabeledField
        label="Product page headline"
        tip="The line under the product name on the product page."
      >
        {(id) => (
          <input
            id={id}
            className="input"
            value={detail.headline}
            disabled={disabled}
            onChange={(event) => onChange(updateDetail(product, { headline: event.target.value }))}
          />
        )}
      </LabeledField>

      <LabeledField
        label="Long description"
        tip="The full story on the product page: materials, what is included, and how to use it."
      >
        {(id) => (
          <textarea
            id={id}
            className="input seller-textarea"
            rows={4}
            value={detail.longDescription}
            disabled={disabled}
            onChange={(event) =>
              onChange(updateDetail(product, { longDescription: event.target.value }))
            }
          />
        )}
      </LabeledField>
      <div className="seller-form-grid">
        <LabeledField
          label="CTA label"
          tip="The button text on the product page, such as Add to bag or Buy now."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              value={product.ctaLabel ?? ""}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...product,
                  ctaLabel: event.target.value || undefined,
                })
              }
              placeholder="Add to bag"
            />
          )}
        </LabeledField>
        <LabeledField
          label="Image alt text"
          tip="A short description of the main photo for people who cannot see it, and for search."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              value={product.image_alt}
              disabled={disabled}
              onChange={(event) => onChange({ ...product, image_alt: event.target.value })}
            />
          )}
        </LabeledField>
      </div>
      </ProductFold>

      <ProductFold
        title="Gallery"
        icon="gallery"
        hint="Optional extra photos for the product page."
        tip="Add more views shoppers can browse after the main photo."
        defaultOpen={galleryOpen}
      >
      <div className="seller-gallery-setup">
        <div className="seller-offerings__toolbar">
          <div>
            <p className="seller-offerings__hint">Each extra photo can have its own description.</p>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={disabled}
            onClick={() => {
              const next: CollectionProductGalleryImage = {
                src: "",
                alt: `${product.name || "Product"} gallery`,
              };
              onChange(updateDetail(product, { gallery: [...gallery, next] }));
            }}
          >
            Add image
          </button>
        </div>
        <div className="seller-gallery-setup__list">
          {gallery.map((item, index) => (
            <article key={`gallery-${index}`} className="seller-gallery-setup__item">
              <SellerImageUploadField
                label={`Gallery image ${index + 1}`}
                tip="Another view of the product. Use JPG, PNG, WebP, or GIF, up to 5MB."
                value={item.src}
                aspect="square"
                disabled={disabled}
                onChange={(url) => {
                  const next = gallery.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, src: url } : entry,
                  );
                  onChange(updateDetail(product, { gallery: next }));
                }}
                onError={onError}
              />
              <LabeledField
                label="Alt text"
                tip="Describe this photo so it stays useful for people who cannot see it."
              >
                {(id) => (
                  <input
                    id={id}
                    className="input"
                    value={item.alt}
                    disabled={disabled}
                    onChange={(event) => {
                      const next = gallery.map((entry, entryIndex) =>
                        entryIndex === index ? { ...entry, alt: event.target.value } : entry,
                      );
                      onChange(updateDetail(product, { gallery: next }));
                    }}
                  />
                )}
              </LabeledField>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={disabled}
                onClick={() => {
                  onChange(
                    updateDetail(product, {
                      gallery: gallery.filter((_, entryIndex) => entryIndex !== index),
                    }),
                  );
                }}
              >
                Remove image
              </button>
            </article>
          ))}
        </div>
      </div>
      </ProductFold>

      {product.kind === "physical" ? (
        <>
          <ProductFold
            title="Sizes and colors"
            icon="options"
            hint="Optional choices shoppers pick before they buy."
            tip="Add sizes such as S, M, and L, and color names with a hex swatch."
            defaultOpen={optionsOpen}
          >
          <div className="seller-gallery-setup">
            <div className="seller-offerings__toolbar">
              <div>
                <h3 className="seller-gallery-setup__title">Sizes</h3>
                <p className="seller-offerings__hint">Leave this empty if the product has one size.</p>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                disabled={disabled}
                onClick={() => {
                  const id = `size-${sizes.length + 1}`;
                  const next: CollectionProductSize = { id, label: "", hint: "" };
                  onChange(
                    updateDetail(product, {
                      sizes: [...sizes, next],
                      defaultSizeId: detail.defaultSizeId || id,
                    }),
                  );
                }}
              >
                Add size
              </button>
            </div>
            {sizes.map((size, index) => (
              <div key={size.id} className="seller-form-grid">
                <LabeledField
                  label="Size label"
                  tip="The choice shoppers pick, such as M."
                >
                  {(id) => (
                    <input
                      id={id}
                      className="input"
                      value={size.label}
                      disabled={disabled}
                      onChange={(event) => {
                        const next = sizes.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, label: event.target.value } : entry,
                        );
                        onChange(updateDetail(product, { sizes: next }));
                      }}
                      placeholder="M"
                    />
                  )}
                </LabeledField>
                <LabeledField
                  label="Hint"
                  tip="A fit note shown with the size, such as 54–63kg."
                >
                  {(id) => (
                    <input
                      id={id}
                      className="input"
                      value={size.hint}
                      disabled={disabled}
                      onChange={(event) => {
                        const next = sizes.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, hint: event.target.value } : entry,
                        );
                        onChange(updateDetail(product, { sizes: next }));
                      }}
                      placeholder="54-63kg"
                    />
                  )}
                </LabeledField>
                <div className="field">
                  <span className="field-label">&nbsp;</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    disabled={disabled}
                    onClick={() => {
                      const next = sizes.filter((_, entryIndex) => entryIndex !== index);
                      onChange(
                        updateDetail(product, {
                          sizes: next,
                          defaultSizeId:
                            detail.defaultSizeId === size.id
                              ? next[0]?.id || ""
                              : detail.defaultSizeId,
                        }),
                      );
                    }}
                  >
                    Remove size
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="seller-gallery-setup">
            <div className="seller-offerings__toolbar">
              <div>
                <h3 className="seller-gallery-setup__title">Colors</h3>
                <p className="seller-offerings__hint">Leave this empty if the product has one color.</p>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                disabled={disabled}
                onClick={() => {
                  const id = `color-${colors.length + 1}`;
                  const next: CollectionProductColor = {
                    id,
                    label: "",
                    swatch: "#cccccc",
                    image: product.image || "",
                  };
                  onChange(
                    updateDetail(product, {
                      colors: [...colors, next],
                      defaultColorId: detail.defaultColorId || id,
                    }),
                  );
                }}
              >
                Add color
              </button>
            </div>
            {colors.map((color, index) => (
              <div key={color.id} className="seller-form-grid">
                <LabeledField
                  label="Color label"
                  tip="The color name shoppers see, such as Olive."
                >
                  {(id) => (
                    <input
                      id={id}
                      className="input"
                      value={color.label}
                      disabled={disabled}
                      onChange={(event) => {
                        const next = colors.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, label: event.target.value } : entry,
                        );
                        onChange(updateDetail(product, { colors: next }));
                      }}
                      placeholder="Olive"
                    />
                  )}
                </LabeledField>
                <LabeledField
                  label="Swatch"
                  tip="The color chip, written as a hex code such as #5f6b4e."
                >
                  {(id) => (
                    <input
                      id={id}
                      className="input"
                      value={color.swatch}
                      disabled={disabled}
                      onChange={(event) => {
                        const next = colors.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, swatch: event.target.value } : entry,
                        );
                        onChange(updateDetail(product, { colors: next }));
                      }}
                      placeholder="#5f6b4e"
                    />
                  )}
                </LabeledField>
                <div className="field">
                  <span className="field-label">&nbsp;</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    disabled={disabled}
                    onClick={() => {
                      const next = colors.filter((_, entryIndex) => entryIndex !== index);
                      onChange(
                        updateDetail(product, {
                          colors: next,
                          defaultColorId:
                            detail.defaultColorId === color.id
                              ? next[0]?.id || ""
                              : detail.defaultColorId,
                        }),
                      );
                    }}
                  >
                    Remove color
                  </button>
                </div>
              </div>
            ))}
          </div>
          </ProductFold>

          <ProductFold
            title="Delivery"
            icon="delivery"
            hint="Where it ships from, the fee, returns, and cash on delivery."
            tip="Shown on the product page for physical products. You can fill this in after the first save."
            defaultOpen={deliveryOpen}
          >
          <div className="seller-form-grid">
            <LabeledField
              label="Ship from"
              tip="Where the order ships from. This is shown on the product page."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  value={delivery.location}
                  disabled={disabled}
                  onChange={(event) =>
                    onChange(
                      updateDetail(product, {
                        delivery: { ...delivery, location: event.target.value },
                      }),
                    )
                  }
                />
              )}
            </LabeledField>
            <LabeledField
              label="Standard fee"
              tip="The usual shipping cost, including the currency, such as $5."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  value={delivery.standardFee}
                  disabled={disabled}
                  onChange={(event) =>
                    onChange(
                      updateDetail(product, {
                        delivery: { ...delivery, standardFee: event.target.value },
                      }),
                    )
                  }
                />
              )}
            </LabeledField>
            <LabeledField
              label="Returns"
              tip="Your return window and conditions, such as 30-day returns."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  value={delivery.returns}
                  disabled={disabled}
                  onChange={(event) =>
                    onChange(
                      updateDetail(product, {
                        delivery: { ...delivery, returns: event.target.value },
                      }),
                    )
                  }
                />
              )}
            </LabeledField>
            <LabeledField
              label="Warranty"
              tip="Any warranty you offer. Write None when the product has no warranty."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  value={delivery.warranty}
                  disabled={disabled}
                  onChange={(event) =>
                    onChange(
                      updateDetail(product, {
                        delivery: { ...delivery, warranty: event.target.value },
                      }),
                    )
                  }
                />
              )}
            </LabeledField>
          </div>
          <div className="seller-toggle">
            <span>
              <strong className="seller-toggle__label-row">
                Cash on delivery
                <HelpTip
                  label="Cash on delivery"
                  text="Let shoppers pay when the order arrives instead of paying online."
                />
              </strong>
            </span>
            <label className={`toggle-switch${disabled ? " is-disabled" : ""}`}>
              <input
                type="checkbox"
                checked={delivery.cod}
                disabled={disabled}
                onChange={(event) =>
                  onChange(
                    updateDetail(product, {
                      delivery: { ...delivery, cod: event.target.checked },
                    }),
                  )
                }
              />
              <span className="toggle-switch__track" aria-hidden="true">
                <span className="toggle-switch__thumb" />
              </span>
            </label>
          </div>
          </ProductFold>
        </>
      ) : null}
    </div>
  );
}
