"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  EMAIL_CHANGE_VERIFY_NOTICE_EVENT,
  clearEmailChangeVerifyNotice,
  readEmailChangeVerifyNotice,
  type EmailChangeVerifyNotice,
} from "@/lib/feed/email-change-verify-notice";
import {
  PASSWORD_OTP_NOTICE_EVENT,
  readPasswordOtpNotice,
  type PasswordOtpNotice,
} from "@/lib/feed/password-otp-notice";

export function NotificationsButton() {
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [emailNotice, setEmailNotice] = useState<EmailChangeVerifyNotice | null>(null);
  const [passwordNotice, setPasswordNotice] = useState<PasswordOtpNotice | null>(null);
  const [open, setOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    function sync() {
      setEmailNotice(readEmailChangeVerifyNotice());
      setPasswordNotice(readPasswordOtpNotice());
    }
    sync();
    window.addEventListener(EMAIL_CHANGE_VERIFY_NOTICE_EVENT, sync);
    window.addEventListener(PASSWORD_OTP_NOTICE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EMAIL_CHANGE_VERIFY_NOTICE_EVENT, sync);
      window.removeEventListener(PASSWORD_OTP_NOTICE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const hasNotice = Boolean(emailNotice || passwordNotice);

  async function copyLink() {
    if (!emailNotice) return;
    try {
      await navigator.clipboard.writeText(emailNotice.verifyUrl);
      setCopiedLink(true);
    } catch {
      setCopiedLink(false);
    }
  }

  async function copyCode() {
    if (!passwordNotice) return;
    try {
      await navigator.clipboard.writeText(passwordNotice.code);
      setCopiedCode(true);
    } catch {
      setCopiedCode(false);
    }
  }

  function toggle() {
    setCopiedLink(false);
    setCopiedCode(false);
    setOpen((current) => !current);
  }

  function confirmEmail() {
    clearEmailChangeVerifyNotice();
    setEmailNotice(null);
    setOpen(false);
  }

  return (
    <div className="password-otp-notice" ref={rootRef}>
      <button
        type="button"
        className={`nav-notify${hasNotice ? " nav-notify--alert" : ""}`}
        aria-label="Notifications"
        aria-expanded={open}
        aria-controls={titleId}
        onClick={toggle}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        {hasNotice ? <span className="nav-notify__dot" aria-hidden="true" /> : null}
      </button>
      {open ? (
        <div className="password-otp-notice__panel" role="dialog" aria-labelledby={titleId}>
          <p className="password-otp-notice__label">Notifications</p>
          <h2 id={titleId} className="password-otp-notice__title">
            {hasNotice ? "New for you" : "No notifications"}
          </h2>
          {!hasNotice ? (
            <p className="password-otp-notice__copy">Password codes and email confirmations show up here.</p>
          ) : null}
          {emailNotice ? (
            <div className="password-otp-notice__item">
              <h3 className="password-otp-notice__title">Confirm new email</h3>
              <p className="password-otp-notice__copy">
                Sent to {emailNotice.email}. Your current email stays active until you open this link.
              </p>
              <a href={emailNotice.verifyUrl} className="btn btn--primary btn--sm" onClick={confirmEmail}>
                Confirm email
              </a>
              <a href={emailNotice.verifyUrl} className="verify-email-inbox__link" onClick={confirmEmail}>
                {emailNotice.verifyUrl}
              </a>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => void copyLink()}>
                {copiedLink ? "Copied" : "Copy link"}
              </button>
            </div>
          ) : null}
          {passwordNotice ? (
            <div className="password-otp-notice__item">
              <h3 className="password-otp-notice__title">Password code</h3>
              <p className="password-otp-notice__copy">
                Sent to {passwordNotice.email}. Use this code to choose a new password.
              </p>
              <p className="password-otp-notice__code" aria-label={`Password code ${passwordNotice.code}`}>
                {passwordNotice.code}
              </p>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => void copyCode()}>
                {copiedCode ? "Copied" : "Copy code"}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
