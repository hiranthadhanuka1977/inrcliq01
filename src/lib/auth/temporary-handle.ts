export const TEMPORARY_HANDLE_PREFIX = "inrcliq";

const TEMPORARY_HANDLE_PATTERN = new RegExp(`^${TEMPORARY_HANDLE_PREFIX}\\d+$`, "i");

export function bareHandle(value: string | null | undefined) {
  return value?.trim().replace(/^@/, "") ?? "";
}

export function isTemporaryHandle(value: string | null | undefined) {
  const handle = bareHandle(value);
  if (!handle) return false;
  return TEMPORARY_HANDLE_PATTERN.test(handle);
}

/** A member-chosen @name, not auto-assigned during onboarding skip. */
export function hasChosenHandle(value: string | null | undefined) {
  const handle = bareHandle(value);
  if (!handle) return false;
  return !isTemporaryHandle(handle);
}