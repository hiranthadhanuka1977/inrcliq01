"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { SellerExpiredNotice } from "@/components/seller/SellerExpiredNotice";
import { BIO_MAX_LENGTH } from "@/lib/seller/profile-bio";

type SellerPublicBioViewProps = {
  displayName: string;
  slug: string;
  bio: string;
  readOnly?: boolean;
};

export function SellerPublicBioView({
  displayName,
  slug,
  bio: initialBio,
  readOnly = false,
}: SellerPublicBioViewProps) {
  const router = useRouter();
  const [bio, setBio] = useState(initialBio);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const remaining = BIO_MAX_LENGTH - bio.length;
  const profileHref = `/feed/profile/${encodeURIComponent(slug)}`;
  const firstName = displayName.split(" ")[0] || "your";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly) {
      setError("Your subscription has expired. Reactivate to change your short bio.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/seller/profile/bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bio }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        bio?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Unable to update your short bio.");
        return;
      }
      const saved = typeof data.bio === "string" ? data.bio : bio.trim();
      setBio(saved);
      setMessage("Short bio updated. Fans will see it on your public profile.");
      router.refresh();
    } catch {
      setError("Unable to update your short bio.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="seller-panel">
      <header className="seller-panel__head">
        <p className="seller-panel__eyebrow">
          <Link href="/seller/settings">Settings</Link>
          <span aria-hidden="true"> · </span>
          Short bio
        </p>
        <h1 className="seller-panel__title">Short bio</h1>
        <p className="seller-panel__subtitle">
          Write a short description fans read under {firstName}&apos;s name on the public profile.
        </p>
      </header>

      {readOnly ? <SellerExpiredNotice /> : null}

      <form className="seller-bio-editor" onSubmit={(event) => void handleSubmit(event)}>
        <label className="field">
          <span className="field__label">Bio</span>
          <textarea
            className="input seller-textarea"
            value={bio}
            onChange={(event) => {
              setMessage("");
              setError("");
              setBio(event.target.value.slice(0, BIO_MAX_LENGTH));
            }}
            rows={5}
            maxLength={BIO_MAX_LENGTH}
            placeholder="Tell fans who you are and what they will find on your profile."
            disabled={busy || readOnly}
          />
        </label>

        <p className="seller-bio-editor__meta" aria-live="polite">
          {remaining} characters left
        </p>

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

        <div className="seller-form-actions">
          <button type="submit" className="btn btn--primary" disabled={busy || readOnly}>
            {busy ? "Saving…" : "Save bio"}
          </button>
          <Link href={profileHref} className="btn btn--secondary">
            View public profile
          </Link>
        </div>
      </form>
    </div>
  );
}
