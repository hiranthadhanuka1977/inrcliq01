"use client";

import { useEffect } from "react";
import { clearEmailChangeVerifyNotice } from "@/lib/feed/email-change-verify-notice";

export function EmailChangedSuccessEffects() {
  useEffect(() => {
    clearEmailChangeVerifyNotice();
  }, []);

  return null;
}