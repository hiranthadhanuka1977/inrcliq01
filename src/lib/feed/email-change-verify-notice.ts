export const EMAIL_CHANGE_VERIFY_NOTICE_KEY = "inrcliq_email_change_verify_notice";
export const EMAIL_CHANGE_VERIFY_NOTICE_EVENT = "inrcliq-email-change-verify-notice";

export type EmailChangeVerifyNotice = {
  email: string;
  verifyUrl: string;
};

export function publishEmailChangeVerifyNotice(notice: EmailChangeVerifyNotice) {
  sessionStorage.setItem(EMAIL_CHANGE_VERIFY_NOTICE_KEY, JSON.stringify(notice));
  window.dispatchEvent(new Event(EMAIL_CHANGE_VERIFY_NOTICE_EVENT));
}

export function readEmailChangeVerifyNotice(): EmailChangeVerifyNotice | null {
  const raw = sessionStorage.getItem(EMAIL_CHANGE_VERIFY_NOTICE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as EmailChangeVerifyNotice;
    if (!parsed.email || !parsed.verifyUrl) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearEmailChangeVerifyNotice() {
  sessionStorage.removeItem(EMAIL_CHANGE_VERIFY_NOTICE_KEY);
  window.dispatchEvent(new Event(EMAIL_CHANGE_VERIFY_NOTICE_EVENT));
}