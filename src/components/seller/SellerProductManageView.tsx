"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { SellerProductForm } from "@/components/seller/SellerProductForm";
import { useSellerToolPaths } from "@/components/seller/SellerToolPaths";
import {
  getProductReadiness,
  isProductArchived,
  productHasCoreFields,
  type SellerCollectionConfig,
} from "@/lib/seller/collection-helpers";
import type { CollectionProduct } from "@/types/feed/collection";

type SellerProductManageViewProps = {
  productKey: string;
  initialConfig: SellerCollectionConfig;
};

export function SellerProductManageView({
  productKey,
  initialConfig,
}: SellerProductManageViewProps) {
  const router = useRouter();
  const paths = useSellerToolPaths();
  const [enabled] = useState(initialConfig.enabled);
  const [title] = useState(initialConfig.title);
  const [subtitle] = useState(initialConfig.subtitle);
  const [products, setProducts] = useState(initialConfig.products);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const product = useMemo(
    () => products.find((item) => item.id === productKey) ?? null,
    [products, productKey],
  );

  const readiness = product ? getProductReadiness(product) : null;
  const displayName = product?.name.trim() || "Untitled product";
  const deleteNameMatches = deleteConfirmName.trim() === displayName;
  const archived = product ? isProductArchived(product) : false;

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

  async function saveProducts(
    nextProducts: CollectionProduct[],
    options?: { successMessage?: string; redirectOnDelete?: boolean },
  ) {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/seller/collection", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled,
          title,
          subtitle,
          products: nextProducts,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Unable to save product.");
        return false;
      }

      setProducts(data.products);
      if (options?.redirectOnDelete) {
        router.push(paths.collectionProducts);
        router.refresh();
        return true;
      }
      setMessage(options?.successMessage ?? "Product saved.");
      return true;
    } catch {
      setError("Unable to save product.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!product) return;

    if (!product.archived && product.published && !productHasCoreFields(product)) {
      setError("Published products need a name, price, description, and image.");
      return;
    }

    await saveProducts(products);
  }

  function updateProduct(next: CollectionProduct) {
    setProducts((current) =>
      current.map((item) => (item.id === productKey ? next : item)),
    );
  }

  async function handleDelete() {
    if (!product || !deleteNameMatches) return;
    await saveProducts(
      products.filter((item) => item.id !== productKey),
      { redirectOnDelete: true },
    );
  }

  async function setArchived(nextArchived: boolean, mode?: "live" | "draft") {
    if (!product) return;
    if (!nextArchived && mode === "live" && !productHasCoreFields(product)) {
      setMenuOpen(false);
      setError("A live product needs a name, price, description, and image.");
      return;
    }
    const next = products.map((item) =>
      item.id === productKey
        ? {
            ...item,
            archived: nextArchived,
            active: true,
            published: !nextArchived && mode === "live",
          }
        : item,
    );
    setMenuOpen(false);
    await saveProducts(next, {
      successMessage: nextArchived
        ? "Product archived. It is hidden from your store."
        : mode === "live"
          ? "Product is live again."
          : "Product is a draft again.",
    });
  }

  if (!product) {
    return (
      <section className="seller-panel">
        <div className="seller-empty">
          <strong>Product not found</strong>
          <p>This product may have been deleted.</p>
          <Link href={paths.collectionProducts} className="btn btn--primary btn--sm">
            Back to products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seller-panel" aria-labelledby="seller-product-manage-title">
      <div className="seller-panel__head seller-panel__head--split">
        <div>
          <p className="seller-panel__eyebrow">
            <Link href={paths.collectionProducts}>← Back to products</Link>
          </p>
          <h1 className="seller-panel__title" id="seller-product-manage-title">
            {displayName}
          </h1>
          <p className="seller-panel__subtitle">
            Edit listing details, gallery, and publish state for this product.
          </p>
        </div>
        <div className="seller-panel__tools">
          {readiness ? (
            <span className={`seller-status seller-status--${readiness.status}`}>
              {readiness.label}
            </span>
          ) : null}
          <div className="seller-context-menu" ref={menuRef}>
            <button
              type="button"
              className="btn btn--ghost btn--sm btn--icon seller-context-menu__trigger"
              aria-label="Product options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              disabled={saving}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18">
                <circle cx="12" cy="5" r="1.75" />
                <circle cx="12" cy="12" r="1.75" />
                <circle cx="12" cy="19" r="1.75" />
              </svg>
            </button>
            {menuOpen ? (
              <div className="seller-context-menu__dropdown" role="menu" aria-label="Product options">
                {archived ? (
                  <>
                    <button
                      type="button"
                      className="seller-context-menu__item"
                      role="menuitem"
                      disabled={saving}
                      onClick={() => void setArchived(false, "live")}
                    >
                      Make live
                    </button>
                    <button
                      type="button"
                      className="seller-context-menu__item"
                      role="menuitem"
                      disabled={saving}
                      onClick={() => void setArchived(false, "draft")}
                    >
                      Move to draft
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="seller-context-menu__item"
                    role="menuitem"
                    disabled={saving}
                    onClick={() => void setArchived(true)}
                  >
                    Archive
                  </button>
                )}
                <button
                  type="button"
                  className="seller-context-menu__item seller-context-menu__item--danger"
                  role="menuitem"
                  disabled={saving}
                  onClick={() => {
                    setMenuOpen(false);
                    setDeleteConfirmName("");
                    setDeleteOpen(true);
                  }}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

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

      <form onSubmit={handleSubmit}>
        <SellerProductForm
          product={product}
          onChange={updateProduct}
          onError={setError}
          disabled={saving}
        />
        <div className="seller-form-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? "Saving…" : "Save product"}
          </button>
        </div>
      </form>

      {deleteOpen ? (
        <div className="modal-backdrop is-open" role="dialog" aria-modal="true">
          <div className="modal text-center">
            <h2>Delete product?</h2>
            <p className="subtitle mt-4">
              This permanently removes “{displayName}” from your collection. Type the product name to confirm.
            </p>
            <label className="field mt-6 text-left">
              <span className="field-label">Product name</span>
              <input
                className="input"
                value={deleteConfirmName}
                onChange={(event) => setDeleteConfirmName(event.target.value)}
                placeholder={displayName}
              />
            </label>
            <div className="seller-delete-modal__actions">
              <button
                type="button"
                className="btn btn--danger"
                disabled={saving || !deleteNameMatches}
                onClick={() => void handleDelete()}
              >
                {saving ? "Deleting…" : "Delete permanently"}
              </button>
              <button
                type="button"
                className="btn btn--outline-info"
                disabled={saving}
                onClick={() => setDeleteOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
