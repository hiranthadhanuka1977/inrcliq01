"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { LOGIN_CODE_COOLDOWN_SECONDS } from "@/lib/auth/login-code.constants";
import { EmailChangeVerifyNoticeButton } from "@/components/feed/account/EmailChangeVerifyNoticeButton";
import { PasswordOtpNoticeButton } from "@/components/feed/account/PasswordOtpNoticeButton";
import { getEmailValidationError } from "@/lib/form-validation";
import {
  clearEmailChangeVerifyNotice,
  publishEmailChangeVerifyNotice,
} from "@/lib/feed/email-change-verify-notice";
import {
  clearPasswordOtpNotice,
  publishPasswordOtpNotice,
} from "@/lib/feed/password-otp-notice";
import { maskEmailAddress } from "@/lib/utils/email-display";

type Step = "reauth" | "email" | "sent";
type ReauthMethod = "password" | "code";

export default function ChangeEmailView({
  currentEmail,
  hasPassword,
  error,
}: {
  currentEmail: string;
  hasPassword: boolean;
  error?: "invalid" | "taken" | null;
}) {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("reauth");
  const [reauthMethod, setReauthMethod] = useState<ReauthMethod>(hasPassword ? "password" : "code");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [apiError, setApiError] = useState(
    error === "taken"
      ? "That email was claimed by another account before you confirmed it."
      : error === "invalid"
        ? "That verification link is invalid or has expired."
        : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [reauthCodeSent, setReauthCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const maskedCurrentEmail = maskEmailAddress(currentEmail);

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setInterval(() => {
      setCooldown((value) => {
        if (value <= 1) {
          return 0;
        }
        return value - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  const reauthCooldownPercent =
    cooldown > 0
      ? Math.min(100, ((LOGIN_CODE_COOLDOWN_SECONDS - cooldown) / LOGIN_CODE_COOLDOWN_SECONDS) * 100)
      : 0;
  const reauthSendDisabled = isSubmitting || cooldown > 0;

  async function sendReauthCode() {
    if (cooldown > 0) return;

    setApiError("");
    setFieldError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feed/me/email/reauth", { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
        email?: string;
        cooldownRemaining?: number;
      };
      if (!response.ok) {
        if (response.status === 429) {
          const remaining = data.cooldownRemaining ?? LOGIN_CODE_COOLDOWN_SECONDS;
          setCooldown(remaining);
          setReauthCodeSent(true);
          setReauthMethod("code");
          if (data.error) {
            setApiError(data.error);
          }
          return;
        }
        setApiError(data.error ?? "Unable to send the confirmation code.");
        return;
      }
      if (!data.email) {
        setApiError(data.error ?? "Unable to send the confirmation code.");
        return;
      }
      if (data.code) {
        publishPasswordOtpNotice({ code: data.code, email: data.email });
      }
      setReauthCodeSent(true);
      setCooldown(data.cooldownRemaining ?? LOGIN_CODE_COOLDOWN_SECONDS);
      setReauthMethod("code");
      setCode("");
    } catch {
      setApiError("Unable to send the confirmation code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleReauth(event: FormEvent) {
    event.preventDefault();
    setApiError("");
    setFieldError("");

    if (reauthMethod === "password") {
      if (!password) {
        setFieldError("Enter your password.");
        passwordRef.current?.focus();
        return;
      }
    } else if (!/^\d{6}$/.test(code.trim())) {
      setFieldError("Enter the 6-digit code.");
      codeRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feed/me/email/reauth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          reauthMethod === "password" ? { password } : { code: code.trim() },
        ),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setApiError(data.error ?? "Unable to confirm your identity.");
        return;
      }
      setStep("email");
    } catch {
      setApiError("Unable to confirm your identity.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEmailSubmit(event: FormEvent) {
    event.preventDefault();
    setApiError("");
    const validationError = getEmailValidationError(email, "Please enter your new email address.");
    if (validationError) {
      setFieldError(validationError);
      emailRef.current?.focus();
      return;
    }
    if (email.trim().toLowerCase() === currentEmail.toLowerCase()) {
      setFieldError("That is already your email address.");
      emailRef.current?.focus();
      return;
    }

    setFieldError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feed/me/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          ...(reauthMethod === "password" ? { password } : { code: code.trim() }),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        email?: string;
        verifyUrl?: string;
      };
      if (!response.ok || !data.email) {
        setApiError(data.error ?? "Unable to send the verification email.");
        return;
      }
      clearPasswordOtpNotice();
      if (data.verifyUrl) {
        publishEmailChangeVerifyNotice({ email: data.email, verifyUrl: data.verifyUrl });
      }
      setSentTo(data.email);
      setStep("sent");
    } catch {
      setApiError("Unable to send the verification email.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="main-content account-profile" id="main">
      <div className="account-profile__card">
        {step === "sent" ? (
          <EmailChangeVerifyNoticeButton hiddenUntilNotice placement="corner" />
        ) : step !== "reauth" || reauthMethod === "code" ? (
          <PasswordOtpNoticeButton hiddenUntilNotice placement="corner" />
        ) : null}
        <p className="account-profile__eyebrow">Account</p>
        <h1 className="account-profile__name">Change your email</h1>
        <p className="account-profile__handle">
          {step === "sent"
            ? `We sent a verification link to ${sentTo}. ${maskedCurrentEmail} stays your email until you open that link. We also emailed ${maskedCurrentEmail} about this request.`
            : step === "email"
              ? `Choose the new address. ${maskedCurrentEmail} stays your email until you confirm the verification message.`
              : hasPassword
                ? `Confirm it’s you before changing ${maskedCurrentEmail}. Use your password or a one-time code.`
                : `Confirm it’s you before changing ${maskedCurrentEmail}. We’ll send a one-time code to that address.`}
        </p>

        {step === "sent" ? (
          <>
            <div className="mt-6">
              <div className="account-profile__handle-row">
                <span className="account-profile__handle-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                </span>
                <p className="account-profile__handle">
                  If you haven’t received the verification email, start over and request a new one.
                </p>
              </div>
            </div>
            <div className="account-profile__actions">
              <Link href="/feed/me/edit" className="btn btn--secondary">
                Back to profile information
              </Link>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  clearEmailChangeVerifyNotice();
                  setSentTo("");
                  setEmail("");
                  setPassword("");
                  setCode("");
                  setStep("reauth");
                  setReauthMethod(hasPassword ? "password" : "code");
                  setReauthCodeSent(false);
                  setCooldown(0);
                }}
              >
                Start over
              </button>
            </div>
          </>
        ) : null}

        {step === "reauth" ? (
          <form onSubmit={(event) => void handleReauth(event)}>
            {reauthMethod === "password" ? (
              <div className="field account-profile__handle-form">
                <label className="field-label" htmlFor="profile-change-email-password">
                  Current password
                </label>
                <div className="input-with-action">
                  <input
                    ref={passwordRef}
                    className="input"
                    type={showPassword ? "text" : "password"}
                    id="profile-change-email-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={fieldError ? "profile-change-email-reauth-error" : undefined}
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    className="input-with-action__btn"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((value) => !value)}
                    disabled={isSubmitting}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {fieldError ? (
                  <p className="field-error mt-3" id="profile-change-email-reauth-error" role="alert">
                    {fieldError}
                  </p>
                ) : null}
                <p className="mt-4">
                  <button
                    type="button"
                    className="input-with-action__btn--link"
                    onClick={() => void sendReauthCode()}
                    disabled={reauthSendDisabled}
                    aria-disabled={reauthSendDisabled}
                  >
                    Email me a code instead
                  </button>
                </p>
              </div>
            ) : (
              <div className="field account-profile__handle-form">
                <label className="field-label" htmlFor="profile-change-email-code">
                  6-digit code
                </label>
                <input
                  ref={codeRef}
                  className="input"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  id="profile-change-email-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  autoComplete="one-time-code"
                  spellCheck={false}
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={fieldError ? "profile-change-email-reauth-error" : undefined}
                  disabled={isSubmitting}
                />
                {fieldError ? (
                  <p className="field-error mt-3" id="profile-change-email-reauth-error" role="alert">
                    {fieldError}
                  </p>
                ) : null}
                <div
                  className={`resend-cooldown mt-4${cooldown > 0 ? "" : " hidden"}`}
                  id="profile-change-email-reauth-cooldown"
                  aria-live="polite"
                >
                  <div
                    className="resend-progress"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={LOGIN_CODE_COOLDOWN_SECONDS}
                    aria-valuenow={LOGIN_CODE_COOLDOWN_SECONDS - cooldown}
                  >
                    <div
                      className="resend-progress-bar"
                      style={{ width: `${reauthCooldownPercent}%` }}
                    />
                  </div>
                  <p className="resend-countdown">Send again in {cooldown}s</p>
                </div>
                <div className="account-profile__helper-actions mt-4">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => void sendReauthCode()}
                    disabled={reauthSendDisabled}
                    aria-disabled={reauthSendDisabled}
                  >
                    {isSubmitting
                      ? "Sending…"
                      : reauthCodeSent
                        ? "Send code again"
                        : "Send code"}
                  </button>
                  {hasPassword ? (
                    <button
                      type="button"
                      className="input-with-action__btn--link"
                      onClick={() => {
                        setReauthMethod("password");
                        setCode("");
                        setFieldError("");
                        setApiError("");
                      }}
                      disabled={isSubmitting}
                    >
                      Use password instead
                    </button>
                  ) : null}
                </div>
              </div>
            )}

            {apiError ? (
              <p className="field-error mt-4" role="alert">
                {apiError}
              </p>
            ) : null}

            <div className="account-profile__actions">
              <Link
                href="/feed/me/edit"
                className="btn btn--secondary"
                aria-disabled={isSubmitting}
                tabIndex={isSubmitting ? -1 : undefined}
                onClick={(event) => {
                  if (isSubmitting) event.preventDefault();
                }}
              >
                Cancel
              </Link>
              <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
                {isSubmitting ? "Checking…" : "Continue"}
              </button>
            </div>
          </form>
        ) : null}

        {step === "email" ? (
          <form onSubmit={(event) => void handleEmailSubmit(event)}>
            <div className="field account-profile__handle-form">
              <label className="field-label" htmlFor="profile-change-email">
                New email
              </label>
              <input
                ref={emailRef}
                className="input"
                type="email"
                id="profile-change-email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@email.com"
                autoComplete="email"
                spellCheck={false}
                aria-invalid={Boolean(fieldError)}
                aria-describedby={fieldError ? "profile-change-email-error" : undefined}
                disabled={isSubmitting}
              />
              {fieldError ? (
                <p className="field-error mt-3" id="profile-change-email-error" role="alert">
                  {fieldError}
                </p>
              ) : null}
            </div>

            {apiError ? (
              <p className="field-error mt-4" role="alert">
                {apiError}
              </p>
            ) : null}

            <div className="account-profile__actions">
              <button
                type="button"
                className="btn btn--secondary"
                disabled={isSubmitting}
                onClick={() => {
                  setStep("reauth");
                  setFieldError("");
                  setApiError("");
                }}
              >
                Back
              </button>
              <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
                {isSubmitting ? "Sending…" : "Send verification email"}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </main>
  );
}
