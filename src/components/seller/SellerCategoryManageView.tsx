"use client";

import Link from "next/link";
import { SellerExpiredNotice } from "@/components/seller/SellerExpiredNotice";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { HelpTip } from "@/components/seller/HelpTip";
import {
  SellerImageUploadField,
  servicePosterUrl,
} from "@/components/seller/SellerImageUploadField";
import { useSellerToolPaths } from "@/components/seller/SellerToolPaths";
import type {
  CreatorRequestsContent,
  RequestCategory,
  RequestDeliveryFormatKind,
  RequestService,
} from "@/lib/feed/special-requests";
import { formatRequestPriceRange } from "@/lib/feed/special-requests";
import {
  enabledDeliveryFormatKinds,
  newLengthOption,
  resolveServiceDeliveryFormats,
} from "@/lib/feed/delivery-formats";
import {
  categoryHasRequiredImage,
  createEmptyService,
  getCategoryReadiness,
  getServiceReadiness,
  pruneOrphanGalleryItems,
  recomputeStartingRange,
  serviceHasRequiredImage,
  slugifyServiceId,
  withServicePoster,
  type SellerServiceRequestsConfig,
} from "@/lib/seller/service-requests-helpers";

const DELIVERY_FORMAT_LABELS: Record<RequestDeliveryFormatKind, string> = {
  text: "Text",
  audio: "Audio",
  video: "Video",
};

const CATEGORY_ICONS = ["gift", "coach", "stage"] as const;

function FieldWithTip({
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

const DELIVERY_FORMAT_COPY: Record<RequestDeliveryFormatKind, string> = {
  text: "A written message fans can read.",
  audio: "A voice message fans can play.",
  video: "A video message fans can watch.",
};

const FORMAT_OPTION_TIPS: Record<string, string> = {
  Length: "Fans choose how long the delivery is. You can charge an add-on for each length.",
  Tone: "Fans choose the tone, such as warm, funny, or energetic.",
  Framing: "Fans choose how the message is framed, such as a direct greeting or a story.",
  Captions: "Fans can ask for on-screen captions with this format.",
};

function linesToText(lines: string[]) {
  return lines.join("\n");
}

function textToLines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

type SellerCategoryManageViewProps = {
  categoryId: string;
  initialConfig: SellerServiceRequestsConfig;
  initialTab?: "details" | "offerings";
  managementLocked?: boolean;
};

export function SellerCategoryManageView({
  categoryId,
  initialConfig,
  initialTab = "details",
  managementLocked = false,
}: SellerCategoryManageViewProps) {
  const router = useRouter();
  const paths = useSellerToolPaths();
  const [enabled, setEnabled] = useState(initialConfig.enabled);
  const [content, setContent] = useState<CreatorRequestsContent>(initialConfig.content);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [tab, setTab] = useState<"details" | "offerings">(
    initialTab === "offerings" ? "offerings" : "details",
  );
  const menuRef = useRef<HTMLDivElement>(null);

  const category = useMemo(
    () => content.categories.find((item) => item.id === categoryId) ?? null,
    [content.categories, categoryId],
  );

  const categoryDisplayName = category?.title.trim() || "Untitled category";
  const readiness = category ? getCategoryReadiness(category) : null;
  const canAddOffering = category ? categoryHasRequiredImage(category) : false;
  const deleteNameMatches = deleteConfirmName.trim() === categoryDisplayName;

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  async function saveConfig(nextEnabled: boolean, nextContent: CreatorRequestsContent) {
    if (managementLocked) {
      setError("Your subscription has expired. Reactivate to change this category.");
      return false;
    }
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/seller/service-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: nextEnabled,
          content: nextContent,
          autoStartingRange: true,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Unable to save changes.");
        return false;
      }

      setEnabled(data.enabled);
      setContent(data.content);
      setMessage("Saved. Fan profile requests will use this catalog.");
      return true;
    } catch {
      setError("Unable to save changes.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  function updateCategory(
    patch: Partial<
      Pick<
        RequestCategory,
        "title" | "intent" | "blurb" | "popular" | "icon" | "image" | "imageAlt" | "instantBooking"
      >
    >,
  ) {
    setContent((current) => ({
      ...current,
      categories: current.categories.map((item) =>
        item.id === categoryId ? { ...item, ...patch } : item,
      ),
    }));
  }

  async function saveCategoryDetails() {
    if (!category) return;

    // Draft categories (no offerings yet) can be saved without an image.
    // Once offerings exist, the tile image is required.
    if (category.services.length > 0 && !categoryHasRequiredImage(category)) {
      setError(
        `Add a background image for “${category.title || "Untitled category"}” before saving.`,
      );
      return;
    }

    await saveConfig(enabled, content);
  }

  async function removeService(serviceId: string) {
    if (managementLocked) {
      setError("Your subscription has expired. Reactivate to change offerings.");
      return;
    }
    const confirmed = window.confirm("Remove this offering from your public catalog?");
    if (!confirmed) return;

    const previousContent = content;
    const nextCategories = content.categories.map((item) => {
      if (item.id !== categoryId) return item;
      return {
        ...item,
        services: item.services.filter((service) => service.id !== serviceId),
      };
    });
    const nextContent = pruneOrphanGalleryItems({
      ...content,
      categories: nextCategories,
      startingRange: recomputeStartingRange({ ...content, categories: nextCategories }),
    });

    setContent(nextContent);
    const ok = await saveConfig(enabled, nextContent);
    if (!ok) setContent(previousContent);
  }

  function openDeleteDialog() {
    setMenuOpen(false);
    setDeleteConfirmName("");
    setDeleteOpen(true);
    setError("");
  }

  function closeDeleteDialog() {
    setDeleteOpen(false);
    setDeleteConfirmName("");
  }

  async function confirmDeleteCategory(event: FormEvent) {
    event.preventDefault();
    if (!category || !deleteNameMatches) return;

    const nextCategories = content.categories.filter((item) => item.id !== categoryId);
    const nextContent = pruneOrphanGalleryItems({
      ...content,
      categories: nextCategories,
      startingRange: recomputeStartingRange({ ...content, categories: nextCategories }),
    });

    const ok = await saveConfig(enabled, nextContent);
    if (ok) router.push(paths.serviceRequestsOfferings);
  }

  if (!category || !readiness) {
    return (
      <section className="seller-panel">
        <div className="seller-empty">
          <strong>Category not found</strong>
          <p>This category may have been deleted. Return to your offerings list to continue.</p>
          <Link href={paths.serviceRequestsOfferings} className="btn btn--secondary btn--sm">
            Back to offerings
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seller-panel" aria-labelledby="seller-category-manage-title">
      <div className="seller-panel__head seller-requests-head">
        <div>
          <p className="seller-breadcrumb">
            <Link href={paths.serviceRequestsOfferings}>Offerings</Link>
            <span aria-hidden="true"> / </span>
            <span>Manage category</span>
          </p>
          <div className="seller-panel__title-row">
            <h1 className="seller-panel__title" id="seller-category-manage-title">
              {category.title.trim() || "Untitled category"}
            </h1>
            <span className={`seller-status seller-status--${readiness.status}`}>
              {readiness.label}
            </span>
          </div>
          <p className="seller-panel__subtitle">
            Edit the category tile fans see first, then manage the bookable offerings inside it.
          </p>
        </div>
        <div className="seller-requests-head__actions">
          {managementLocked ? null : (
          <div className="seller-context-menu" ref={menuRef}>
            <button
              type="button"
              className="btn btn--ghost btn--sm btn--icon seller-context-menu__trigger"
              aria-label="Category settings"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              disabled={saving}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="18" height="18">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
            {menuOpen ? (
              <div className="seller-context-menu__dropdown" role="menu" aria-label="Category settings">
                <button
                  type="button"
                  className="seller-context-menu__item seller-context-menu__item--danger"
                  role="menuitem"
                  disabled={saving}
                  onClick={openDeleteDialog}
                >
                  Delete category
                </button>
              </div>
            ) : null}
          </div>
          )}
          <Link href={paths.serviceRequestsOfferings} className="btn btn--ghost btn--sm">
            Back to list
          </Link>
        </div>
      </div>

      {managementLocked ? <SellerExpiredNotice /> : null}

      {error ? (
        <p className="seller-banner seller-banner--error" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="seller-banner seller-banner--ok" role="status">
          {message}
        </p>
      ) : null}

      <div className="seller-tabs" role="tablist" aria-label="Category sections">
        {(
          [
            { id: "details", label: "Category" },
            { id: "offerings", label: "Offerings" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`seller-tabs__tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="seller-category-manage">
        {tab === "details" ? (
        <section className="seller-manage-section" aria-labelledby="cat-tile-heading">
          <header className="seller-manage-section__head">
            <div>
              <h2 id="cat-tile-heading" className="seller-manage-section__title">
                Category tile
              </h2>
              <p className="seller-manage-section__hint">
                What fans see first when choosing an experience. Save these details separately from
                offerings.
              </p>
            </div>
          </header>

          <div className="seller-form-grid">
            <FieldWithTip
              label="Title"
              tip="The category name fans see on the tile, such as Special occasion shout outs."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  value={category.title}
                  disabled={managementLocked}
                  onChange={(event) => updateCategory({ title: event.target.value })}
                  placeholder="Special occasion shout outs"
                />
              )}
            </FieldWithTip>
            <FieldWithTip
              label="Intent (fan-facing)"
              tip="A short line above the title that tells fans what this category is for, such as Celebrate someone."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  value={category.intent}
                  disabled={managementLocked}
                  onChange={(event) => updateCategory({ intent: event.target.value })}
                  placeholder="Celebrate someone"
                />
              )}
            </FieldWithTip>
            <FieldWithTip
              label="Icon"
              tip="The small symbol shown with this category while fans choose an experience."
            >
              {(id) => (
                <select
                  id={id}
                  className="select"
                  value={category.icon}
                  disabled={managementLocked}
                  onChange={(event) =>
                    updateCategory({
                      icon: event.target.value as RequestCategory["icon"],
                    })
                  }
                >
                  {CATEGORY_ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              )}
            </FieldWithTip>
          </div>

          <FieldWithTip
            label="Short blurb"
            tip="One or two sentences that explain this category before fans open it."
          >
            {(id) => (
              <textarea
                id={id}
                className="input seller-textarea"
                rows={2}
                value={category.blurb}
                disabled={managementLocked}
                onChange={(event) => updateCategory({ blurb: event.target.value })}
                placeholder="A line that helps fans understand this category"
              />
            )}
          </FieldWithTip>

          <SellerImageUploadField
            label="Category background image"
            hint="Used on the category tile in the fan choose flow. Required before offerings go live."
            tip="The picture on the category tile. Offerings cannot be added until this image is set."
            value={category.image}
            required
            aspect="square"
            disabled={saving || managementLocked}
            onChange={(url) =>
              updateCategory({
                image: url,
                imageAlt: category.imageAlt || category.title || "Category",
              })
            }
            onError={setError}
          />

          <FieldWithTip
            label="Image alt text"
            tip="A short description of the background image for people using screen readers."
          >
            {(id) => (
              <input
                id={id}
                className="input"
                value={category.imageAlt}
                disabled={managementLocked}
                onChange={(event) => updateCategory({ imageAlt: event.target.value })}
                placeholder="Describe the image for accessibility"
              />
            )}
          </FieldWithTip>

          <label className="seller-toggle seller-toggle--compact">
            <input
              type="checkbox"
              checked={Boolean(category.popular)}
              disabled={managementLocked}
              onChange={(event) => updateCategory({ popular: event.target.checked })}
            />
            <span className="seller-toggle__label-row">
              Mark category as popular
              <HelpTip
                label="Popular category"
                text="Marks this category as a popular choice so fans can spot it faster."
              />
            </span>
          </label>

          <div className="seller-toggle seller-toggle--switch">
            <span>
              <strong id="instant-booking-label" className="seller-toggle__label-row">
                Instant booking
                <HelpTip
                  label="Instant booking"
                  text="Instant bookings are approved automatically after payment. Other bookings stay pending until you and the fan agree on the details and conditions."
                />
              </strong>
            </span>
            <label className={`toggle-switch${saving ? " is-disabled" : ""}`}>
              <input
                type="checkbox"
                checked={Boolean(category.instantBooking)}
                disabled={saving || managementLocked}
                onChange={(event) => updateCategory({ instantBooking: event.target.checked })}
                aria-labelledby="instant-booking-label"
              />
              <span className="toggle-switch__track" aria-hidden="true">
                <span className="toggle-switch__thumb" />
              </span>
            </label>
          </div>

          <div className="seller-form-actions">
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => void saveCategoryDetails()}
              disabled={saving || managementLocked}
            >
              {saving ? "Saving…" : "Save category details"}
            </button>
          </div>
        </section>
        ) : (
        <section className="seller-manage-section" aria-labelledby="cat-offerings-heading">
          <header className="seller-manage-section__head">
            <div>
              <h2 id="cat-offerings-heading" className="seller-manage-section__title">
                Offerings in this category
              </h2>
              <p className="seller-manage-section__hint">
                Add and edit open their own pages. Removing an offering saves immediately.
              </p>
            </div>
            {managementLocked ? null : canAddOffering ? (
              <Link href={paths.offeringNew(categoryId)} className="btn btn--primary btn--sm">
                Add offering
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                disabled
                title="Add a category background image before adding offerings"
              >
                Add offering
              </button>
            )}
          </header>

          {!canAddOffering ? (
              <p className="seller-inline-hint" role="status">
                Add a category background image on the Category tab before you can add offerings.
              </p>
          ) : null}

          {category.services.length === 0 ? (
            <div className="seller-empty seller-empty--inset">
              <strong>No offerings yet</strong>
              <p>Add the first bookable service fans can choose in this category.</p>
              {managementLocked ? null : canAddOffering ? (
                <Link href={paths.offeringNew(categoryId)} className="btn btn--secondary btn--sm">
                  Add offering
                </Link>
              ) : (
                <button type="button" className="btn btn--secondary btn--sm" disabled>
                  Add offering
                </button>
              )}
            </div>
          ) : (
            <ul className="seller-service-list">
              {category.services.map((service) => {
                const poster = servicePosterUrl(service);
                const serviceReady = getServiceReadiness(service);
                return (
                  <li key={service.id} className="seller-service-row">
                    <div className="seller-service-row__media">
                      {poster ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={poster} alt="" />
                      ) : (
                        <span className="seller-service-row__media-empty">No image</span>
                      )}
                    </div>
                    <div className="seller-service-row__copy">
                      <div className="seller-service-row__top">
                        <strong>{service.label}</strong>
                        <span className={`seller-status seller-status--${serviceReady.status}`}>
                          {serviceReady.label}
                        </span>
                      </div>
                      <p>{service.blurb || "No short description yet."}</p>
                      <span className="seller-service-row__meta">
                        {formatRequestPriceRange(service.priceMin, service.priceMax)}
                        {service.popular ? " · Popular" : ""}
                        {service.media.kind === "audio" ? " · Audio" : ""}
                      </span>
                    </div>
                    <div className="seller-service-row__actions">
                      <Link
                        href={paths.offering(categoryId, service.id)}
                        className="btn btn--secondary btn--sm"
                      >
                        {managementLocked ? "View" : "Edit"}
                      </Link>
                      {managementLocked ? null : (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm seller-btn-danger"
                        onClick={() => void removeService(service.id)}
                        disabled={saving}
                      >
                        Remove
                      </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        )}
      </div>

      {deleteOpen ? (
        <div className="modal-backdrop is-open" role="dialog" aria-modal="true" aria-labelledby="delete-category-title">
          <div className="modal seller-delete-modal">
            <h2 id="delete-category-title">Delete category?</h2>
            <p className="seller-delete-modal__copy">
              This permanently removes the category and all of its offerings from your public
              catalog. To confirm, type the category name exactly:
            </p>
            <p className="seller-delete-modal__name">
              <strong>{categoryDisplayName}</strong>
            </p>
            <form onSubmit={(event) => void confirmDeleteCategory(event)}>
              <label className="field">
                <span className="field-label">Category name</span>
                <input
                  className="input"
                  value={deleteConfirmName}
                  onChange={(event) => setDeleteConfirmName(event.target.value)}
                  placeholder={categoryDisplayName}
                  autoFocus
                  disabled={saving}
                  autoComplete="off"
                />
              </label>
              <div className="seller-form-actions">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={closeDeleteDialog}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--danger"
                  disabled={saving || !deleteNameMatches}
                >
                  {saving ? "Deleting…" : "Delete category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function ServiceEditorModal({
  service: initial,
  isNew,
  saving,
  onClose,
  onSave,
  presentation = "modal",
  readOnly = false,
}: {
  service: RequestService;
  isNew: boolean;
  saving: boolean;
  onClose: () => void;
  onSave: (service: RequestService) => void | Promise<void>;
  presentation?: "modal" | "page";
  readOnly?: boolean;
}) {
  const [service, setService] = useState<RequestService>(() => ({
    ...initial,
    deliveryFormats: resolveServiceDeliveryFormats(initial),
  }));
  const [onOfferText, setOnOfferText] = useState(linesToText(initial.details.onOffer));
  const [imageError, setImageError] = useState("");
  const [formatError, setFormatError] = useState("");
  const deliveryFormats = resolveServiceDeliveryFormats(service);

  function patchFormat(
    kind: RequestDeliveryFormatKind,
    patch: Partial<(typeof deliveryFormats)[RequestDeliveryFormatKind]>,
  ) {
    setFormatError("");
    setService((current) => {
      const formats = resolveServiceDeliveryFormats(current);
      return {
        ...current,
        deliveryFormats: {
          ...formats,
          [kind]: {
            ...formats[kind],
            ...patch,
          },
        },
      };
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const formats = resolveServiceDeliveryFormats(service);
    if (!enabledDeliveryFormatKinds(formats).length) {
      setFormatError("Enable at least one delivery format (Text, Audio, or Video).");
      return;
    }
    for (const kind of enabledDeliveryFormatKinds(formats)) {
      const config = formats[kind];
      if (config.lengthEnabled && !config.lengthOptions.length) {
        setFormatError(`Add at least one length option for ${DELIVERY_FORMAT_LABELS[kind]}.`);
        return;
      }
    }
    const next: RequestService = {
      ...service,
      label: service.label.trim(),
      blurb: service.blurb.trim(),
      priceMin: Number(service.priceMin) || 0,
      priceMax: Number(service.priceMax) || 0,
      deliveryFormats: formats,
      details: {
        ...service.details,
        about: service.details.about.trim(),
        onOffer: textToLines(onOfferText),
      },
    };
    if (!next.label) return;
    if (next.priceMax < next.priceMin) {
      next.priceMax = next.priceMin;
    }
    if (!serviceHasRequiredImage(next)) {
      setImageError("Add a preview image before saving this offering.");
      return;
    }
    setImageError("");
    setFormatError("");
    void onSave(next);
  }

  return (
    <div
      className={
        presentation === "page"
          ? "seller-service-modal seller-offering-editor"
          : "modal-backdrop is-open"
      }
      role={presentation === "page" ? undefined : "dialog"}
      aria-modal={presentation === "page" ? undefined : true}
    >
      <div className={presentation === "page" ? undefined : "modal seller-service-modal"}>
        {presentation === "modal" ? (
          <>
            <h2>{isNew ? "Add offering" : "Edit offering"}</h2>
            <p className="seller-service-modal__lead">
              This is what fans book inside the category. A preview image is required before it can go
              live.
            </p>
          </>
        ) : null}
        <form onSubmit={handleSubmit}>
          <SellerImageUploadField
            label="Preview / sample image"
            hint="Shown on the service detail card fans see when booking."
            tip="The sample image fans see on this offering. It is required before the offering can go live."
            value={servicePosterUrl(service)}
            required
            aspect="wide"
            disabled={saving}
            onChange={(url) => {
              setImageError("");
              setService({
                ...withServicePoster(service, url),
                deliveryFormats: resolveServiceDeliveryFormats(service),
              });
            }}
            onError={setImageError}
          />
          {imageError ? (
            <p className="field-error" role="alert">
              {imageError}
            </p>
          ) : null}

          <div className="seller-form-grid">
            <FieldWithTip
              label="Offering name"
              tip="The name fans pick when they book, such as Birthday greeting."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  required
                  value={service.label}
                  onChange={(event) => setService({ ...service, label: event.target.value })}
                  placeholder="Birthday greeting"
                />
              )}
            </FieldWithTip>
            <label className="seller-toggle seller-toggle--compact">
              <input
                type="checkbox"
                checked={Boolean(service.popular)}
                onChange={(event) => setService({ ...service, popular: event.target.checked })}
              />
              <span className="seller-toggle__label-row">
                Mark as popular
                <HelpTip
                  label="Popular offering"
                  text="Shows this offering as a popular choice inside the category."
                />
              </span>
            </label>
          </div>
          <label className="seller-toggle">
              <input
                type="checkbox"
                checked={service.published !== false}
                onChange={(event) => setService({ ...service, published: event.target.checked })}
                disabled={saving}
              />
              <span>
                <strong className="seller-toggle__label-row">
                  Publish and make live
                  <HelpTip
                    label="Publish offering"
                    text="When this is on, fans can book the offering. When it is off, the offering stays a draft."
                  />
                </strong>
                <span className="seller-toggle__hint">
                  When on, fans can book this offering on your public requests page.
                </span>
              </span>
            </label>
          <FieldWithTip
            label="Short description"
            tip="The one-line summary fans see in the offering list."
          >
            {(id) => (
              <input
                id={id}
                className="input"
                value={service.blurb}
                onChange={(event) => setService({ ...service, blurb: event.target.value })}
                placeholder="A one-line summary shown in the offering list"
              />
            )}
          </FieldWithTip>
          <div className="seller-form-grid">
            <FieldWithTip
              label="Price min ($)"
              tip="The lowest price in the range fans see. Length add-ons are charged on top of this."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  type="number"
                  min={0}
                  value={service.priceMin}
                  onChange={(event) =>
                    setService({ ...service, priceMin: Number(event.target.value) })
                  }
                />
              )}
            </FieldWithTip>
            <FieldWithTip
              label="Price max ($)"
              tip="The highest price in the range fans see before they personalize the request."
            >
              {(id) => (
                <input
                  id={id}
                  className="input"
                  type="number"
                  min={0}
                  value={service.priceMax}
                  onChange={(event) =>
                    setService({ ...service, priceMax: Number(event.target.value) })
                  }
                />
              )}
            </FieldWithTip>
          </div>

          <section className="seller-formats" aria-labelledby="delivery-formats-heading">
            <header className="seller-formats__intro">
              <h2 id="delivery-formats-heading" className="seller-formats__title">
                Delivery formats
                <HelpTip
                  label="Delivery formats"
                  text="Fans can only request the formats you turn on. Personalization options apply to that format alone."
                />
              </h2>
              <p>
                Turn a format on, then choose what fans can personalize. Length add-ons are charged
                on top of the minimum price.
              </p>
            </header>
            <div className="seller-formats__list">
            {(Object.keys(DELIVERY_FORMAT_LABELS) as RequestDeliveryFormatKind[]).map((kind) => {
              const config = deliveryFormats[kind];
              const formatLabel = DELIVERY_FORMAT_LABELS[kind];
              return (
                <article
                  key={kind}
                  className={`seller-formats__card${config.enabled ? " is-on" : ""}`}
                >
                  <div className="seller-formats__card-head">
                    <div>
                      <h3>{formatLabel}</h3>
                      <p>{DELIVERY_FORMAT_COPY[kind]}</p>
                    </div>
                    <label className={`toggle-switch${saving ? " is-disabled" : ""}`}>
                      <input
                        type="checkbox"
                        checked={config.enabled}
                        disabled={saving}
                        onChange={(event) => patchFormat(kind, { enabled: event.target.checked })}
                        aria-label={`Offer ${formatLabel}`}
                      />
                      <span className="toggle-switch__track" aria-hidden="true">
                        <span className="toggle-switch__thumb" />
                      </span>
                    </label>
                  </div>

                  {config.enabled ? (
                    <div className="seller-formats__body">
                      <p className="seller-formats__choices-label">What fans can personalize</p>
                      <div className="seller-formats__choices" role="group" aria-label={`${formatLabel} options`}>
                        {(
                          [
                            ["lengthEnabled", "Length"],
                            ["toneEnabled", "Tone"],
                            ["framingEnabled", "Framing"],
                            ["captionsEnabled", "Captions"],
                          ] as const
                        ).map(([key, label]) => (
                          <label key={key} className="seller-formats__choice">
                            <input
                              type="checkbox"
                              checked={config[key]}
                              disabled={saving}
                              onChange={(event) => patchFormat(kind, { [key]: event.target.checked })}
                            />
                            <span>
                              <strong>{label}</strong>
                              <small>{FORMAT_OPTION_TIPS[label]}</small>
                            </span>
                          </label>
                        ))}
                      </div>

                      {config.lengthEnabled ? (
                        <div className="seller-formats__lengths">
                          <div className="seller-formats__lengths-head">
                            <h4>Length choices</h4>
                            <p>The add-on is added to the ${service.priceMin || 0} minimum price.</p>
                          </div>
                          <div className="seller-formats__length-labels" aria-hidden="true">
                            <span>Name fans see</span>
                            <span>Add-on ($)</span>
                            <span />
                          </div>
                          <div className="seller-formats__length-rows">
                            {config.lengthOptions.map((option, index) => (
                              <div key={option.id} className="seller-formats__length-row">
                                <input
                                  className="input"
                                  value={option.label}
                                  disabled={saving}
                                  aria-label={`${formatLabel} length name`}
                                  onChange={(event) => {
                                    const lengthOptions = config.lengthOptions.map((row, rowIndex) =>
                                      rowIndex === index
                                        ? { ...row, label: event.target.value }
                                        : row,
                                    );
                                    patchFormat(kind, { lengthOptions });
                                  }}
                                />
                                <input
                                  className="input"
                                  type="number"
                                  min={0}
                                  step={1}
                                  value={option.priceAddon}
                                  disabled={saving}
                                  aria-label={`${formatLabel} length add-on`}
                                  onChange={(event) => {
                                    const lengthOptions = config.lengthOptions.map((row, rowIndex) =>
                                      rowIndex === index
                                        ? {
                                            ...row,
                                            priceAddon: Math.max(0, Number(event.target.value) || 0),
                                          }
                                        : row,
                                    );
                                    patchFormat(kind, { lengthOptions });
                                  }}
                                />
                                <button
                                  type="button"
                                  className="btn btn--secondary btn--sm seller-formats__remove"
                                  disabled={saving || config.lengthOptions.length <= 1}
                                  onClick={() => {
                                    patchFormat(kind, {
                                      lengthOptions: config.lengthOptions.filter((_, rowIndex) => rowIndex !== index),
                                    });
                                  }}
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm seller-formats__add"
                            disabled={saving}
                            onClick={() => {
                              patchFormat(kind, {
                                lengthOptions: [
                                  ...config.lengthOptions,
                                  newLengthOption(kind, config.lengthOptions.length + 1),
                                ],
                              });
                            }}
                          >
                            Add length
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              );
            })}
            </div>
            {formatError ? (
              <p className="field-error" role="alert">
                {formatError}
              </p>
            ) : null}
          </section>

          <FieldWithTip
            label="About"
            tip="The longer description fans read on the offering page."
          >
            {(id) => (
              <textarea
                id={id}
                className="input seller-textarea"
                rows={3}
                value={service.details.about}
                onChange={(event) =>
                  setService({
                    ...service,
                    details: { ...service.details, about: event.target.value },
                  })
                }
                placeholder="Describe the experience for fans"
              />
            )}
          </FieldWithTip>
          <FieldWithTip
            label="What's included (one per line)"
            tip="Each line becomes a bullet in What's on offer. Put one item on each line."
          >
            {(id) => (
              <textarea
                id={id}
                className="input seller-textarea"
                rows={4}
                value={onOfferText}
                onChange={(event) => setOnOfferText(event.target.value)}
                placeholder={"Personalized video message\nDelivered by your chosen date"}
              />
            )}
          </FieldWithTip>
          <div className="seller-form-actions">
            <button type="button" className="btn btn--secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving || readOnly}>
              {saving ? "Saving…" : isNew ? "Add offering" : "Save offering"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SellerOfferingEditView({
  categoryId,
  serviceId,
  initialConfig,
  managementLocked = false,
}: {
  categoryId: string;
  serviceId: string;
  initialConfig: SellerServiceRequestsConfig;
  managementLocked?: boolean;
}) {
  const router = useRouter();
  const paths = useSellerToolPaths();
  const category =
    initialConfig.content.categories.find((item) => item.id === categoryId) ?? null;
  const offering = category?.services.find((item) => item.id === serviceId) ?? null;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const backHref = `${paths.category(categoryId)}?tab=offerings`;

  async function saveOffering(service: RequestService) {
    if (!category || managementLocked) {
      if (managementLocked) {
        setError("Your subscription has expired. Reactivate to change this offering.");
      }
      return;
    }
    setSaving(true);
    setError("");

    const nextCategories = initialConfig.content.categories.map((item) => {
      if (item.id !== categoryId) return item;
      return {
        ...item,
        services: item.services.map((entry) => (entry.id === service.id ? service : entry)),
      };
    });
    const nextContent: CreatorRequestsContent = {
      ...initialConfig.content,
      categories: nextCategories,
      startingRange: recomputeStartingRange({
        ...initialConfig.content,
        categories: nextCategories,
      }),
    };

    try {
      const response = await fetch("/api/seller/service-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: initialConfig.enabled,
          content: nextContent,
          autoStartingRange: true,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Unable to save this offering.");
        return;
      }
      router.push(backHref);
      router.refresh();
    } catch {
      setError("Unable to save this offering.");
    } finally {
      setSaving(false);
    }
  }

  if (!category || !offering) {
    return (
      <section className="seller-panel">
        <div className="seller-empty">
          <strong>Offering not found</strong>
          <p>This offering may have been removed.</p>
          <Link href={backHref} className="btn btn--secondary btn--sm">
            Back to offerings
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seller-panel" aria-labelledby="seller-offering-edit-title">
      <header className="seller-panel__head">
        <p className="seller-panel__eyebrow">
          <Link href={backHref}>← Back to offerings</Link>
        </p>
        <h1 className="seller-panel__title" id="seller-offering-edit-title">
          {offering.label.trim() || "Edit offering"}
        </h1>
        <p className="seller-panel__subtitle">
          Update what fans see when they book this offering in {category.title.trim() || "this category"}.
        </p>
      </header>

      {managementLocked ? <SellerExpiredNotice /> : null}

      {error ? (
        <p className="seller-banner seller-banner--error" role="alert">
          {error}
        </p>
      ) : null}

      <ServiceEditorModal
        presentation="page"
        readOnly={managementLocked}
        service={offering}
        isNew={false}
        saving={saving}
        onClose={() => router.push(backHref)}
        onSave={saveOffering}
      />
    </section>
  );
}

export function SellerOfferingCreateView({
  categoryId,
  initialConfig,
}: {
  categoryId: string;
  initialConfig: SellerServiceRequestsConfig;
}) {
  const router = useRouter();
  const paths = useSellerToolPaths();
  const category =
    initialConfig.content.categories.find((item) => item.id === categoryId) ?? null;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draft] = useState(() => {
    const used = new Set(
      initialConfig.content.categories.flatMap((item) => item.services.map((service) => service.id)),
    );
    return { ...createEmptyService("offering", used), label: "" };
  });
  const backHref = `${paths.category(categoryId)}?tab=offerings`;

  async function saveOffering(service: RequestService) {
    if (!category) return;
    if (!categoryHasRequiredImage(category)) {
      setError("Add a category background image before adding offerings.");
      return;
    }
    setSaving(true);
    setError("");

    const used = new Set(
      initialConfig.content.categories.flatMap((item) => item.services.map((entry) => entry.id)),
    );
    const nextService = {
      ...service,
      id: slugifyServiceId(service.label, used),
      published: service.published === true,
    };
    const nextCategories = initialConfig.content.categories.map((item) => {
      if (item.id !== categoryId) return item;
      return { ...item, services: [...item.services, nextService] };
    });
    const nextContent: CreatorRequestsContent = {
      ...initialConfig.content,
      categories: nextCategories,
      startingRange: recomputeStartingRange({
        ...initialConfig.content,
        categories: nextCategories,
      }),
    };

    try {
      const response = await fetch("/api/seller/service-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: initialConfig.enabled,
          content: nextContent,
          autoStartingRange: true,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Unable to add this offering.");
        return;
      }
      router.push(backHref);
      router.refresh();
    } catch {
      setError("Unable to add this offering.");
    } finally {
      setSaving(false);
    }
  }

  if (!category) {
    return (
      <section className="seller-panel">
        <div className="seller-empty">
          <strong>Category not found</strong>
          <p>This category may have been removed.</p>
          <Link href={paths.serviceRequestsOfferings} className="btn btn--secondary btn--sm">
            Back to offerings
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seller-panel" aria-labelledby="seller-offering-new-title">
      <header className="seller-panel__head">
        <p className="seller-panel__eyebrow">
          <Link href={backHref}>← Back to offerings</Link>
        </p>
        <h1 className="seller-panel__title" id="seller-offering-new-title">
          Add offering
        </h1>
        <p className="seller-panel__subtitle">
          Create a bookable service in {category.title.trim() || "this category"}. Leave publish off
          to keep it as a draft.
        </p>
      </header>

      {error ? (
        <p className="seller-banner seller-banner--error" role="alert">
          {error}
        </p>
      ) : null}

      {!categoryHasRequiredImage(category) ? (
        <div className="seller-empty">
          <strong>Category image required</strong>
          <p>Add a background image on the category page before you add an offering.</p>
          <Link href={paths.category(categoryId)} className="btn btn--secondary btn--sm">
            Back to category
          </Link>
        </div>
      ) : (
        <ServiceEditorModal
          presentation="page"
          service={draft}
          isNew
          saving={saving}
          onClose={() => router.push(backHref)}
          onSave={saveOffering}
        />
      )}
    </section>
  );
}
