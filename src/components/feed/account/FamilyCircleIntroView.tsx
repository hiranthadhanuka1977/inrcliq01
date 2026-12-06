"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FamilyCircleSettingsState } from "@/lib/guardian/family-circle-settings";

const POINTS = [
  {
    title: "Watch over linked minors",
    copy: "See the children linked to you, their activity, and the safety controls that keep conversations appropriate.",
  },
  {
    title: "Review alerts and requests",
    copy: "Approve contact requests, check safety alerts, and step in when a message needs a guardian decision.",
  },
  {
    title: "Set contact rules",
    copy: "Decide who each child can message, and keep trusted people close while blocking the rest.",
  },
];

export default function FamilyCircleIntroView({
  initialState,
  autoEnable = false,
}: {
  initialState: FamilyCircleSettingsState;
  autoEnable?: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState(initialState);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function enableFamilyCircle() {
    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feed/me/family-circle", { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
      } & Partial<FamilyCircleSettingsState>;

      if (response.status === 403 && data.code === "identity_required") {
        const next = encodeURIComponent("/feed/me/settings/family-circle?enable=1");
        router.push(`/feed/me/adult?next=${next}`);
        return;
      }

      if (!response.ok) {
        setError(data.error ?? "Unable to enable Family Circle.");
        return;
      }

      setState({
        ...state,
        enabled: true,
        canDisable: !state.hasMinors,
        identityVerified: true,
        navVisible: true,
        ...data,
      });
      router.refresh();
    } catch {
      setError("Unable to enable Family Circle.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function setNavVisible(navVisible: boolean) {
    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feed/me/family-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ navVisible }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      } & Partial<FamilyCircleSettingsState>;
      if (!response.ok) {
        setError(data.error ?? "Unable to update the left navigation.");
        return;
      }
      setState({
        ...state,
        navVisible,
        ...data,
      });
      router.refresh();
    } catch {
      setError("Unable to update the left navigation.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function disableFamilyCircle() {
    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feed/me/family-circle", { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      } & Partial<FamilyCircleSettingsState>;
      if (!response.ok) {
        setError(data.error ?? "Unable to turn off Family Circle.");
        return;
      }
      setState({
        ...state,
        enabled: false,
        canDisable: false,
        ...data,
      });
      router.refresh();
    } catch {
      setError("Unable to turn off Family Circle.");
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    if (!autoEnable || state.enabled || isSubmitting) return;
    void enableFamilyCircle();
    // Run once when returning from age verification with ?enable=1.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoEnable]);

  return (
    <main className="main-content account-profile" id="main">
      <div className="account-profile__card account-settings family-circle-intro">
        <div className="account-settings__head">
          <div>
            <p className="account-profile__eyebrow">Privacy and safety</p>
            <h1 className="account-profile__name">Family Circle</h1>
            <p className="family-circle-intro__lead">
              Family Circle helps adults look after minors on InrCliq — alerts, contact rules, and
              approval requests in one place. You can turn it on even before anyone is linked.
            </p>
          </div>
        </div>

        <ul className="family-circle-intro__points">
          {POINTS.map((point) => (
            <li key={point.title}>
              <strong>{point.title}</strong>
              <span>{point.copy}</span>
            </li>
          ))}
        </ul>

        {state.enabled ? (
          <div className="family-circle-intro__status" role="status">
            <p>
              {state.hasMinors
                ? "Family Circle is on because you have minors to monitor."
                : "Family Circle is on for this account."}
            </p>
            <div className="family-circle-intro__nav-toggle">
              <div>
                <strong id="family-circle-nav-label">Show in left navigation</strong>
                <p>
                  Turn this off to hide Family Circle from the left menu. You can still open it
                  from Settings.
                </p>
              </div>
              <label className={`toggle-switch${isSubmitting ? " is-disabled" : ""}`}>
                <input
                  type="checkbox"
                  checked={state.navVisible}
                  onChange={(event) => void setNavVisible(event.target.checked)}
                  disabled={isSubmitting}
                  aria-labelledby="family-circle-nav-label"
                />
                <span className="toggle-switch__track" aria-hidden="true">
                  <span className="toggle-switch__thumb" />
                </span>
              </label>
            </div>
            <div className="account-settings__actions">
              <Link href="/family-circle" className="btn btn--primary">
                Open Family Circle
              </Link>
              {state.canDisable ? (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => void disableFamilyCircle()}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Turning off…" : "Turn off"}
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="family-circle-intro__status">
            <p>
              {state.identityVerified
                ? "Turn Family Circle on to add it to the left menu. You can do this before anyone is linked."
                : "Confirm you are an adult with an ID and a selfie, then Family Circle turns on and appears in the left menu."}
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => void enableFamilyCircle()}
              disabled={isSubmitting || state.identityRejected}
            >
              {isSubmitting ? "Enabling…" : "Enable Family Circle"}
            </button>
            {state.identityRejected ? (
              <p className="field-error" role="alert">
                Identity verification was rejected. You cannot enable Family Circle until it is
                accepted.
              </p>
            ) : null}
          </div>
        )}

        {error ? (
          <p className="field-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="account-profile__actions">
          <Link href="/feed/me/settings" className="btn btn--secondary">
            Back to settings
          </Link>
        </div>
      </div>
    </main>
  );
}
