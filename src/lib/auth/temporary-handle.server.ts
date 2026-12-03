import { randomBytes, randomInt } from "node:crypto";
import { setUserHandle } from "@/lib/feed/set-user-handle";
import { TEMPORARY_HANDLE_PREFIX } from "@/lib/auth/temporary-handle";

function randomTemporaryHandleCandidate() {
  return `${TEMPORARY_HANDLE_PREFIX}${randomInt(100_000, 9_999_999)}`;
}

export async function assignTemporaryHandle(userId: string) {
  const maxAttempts = 16;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const handle = randomTemporaryHandleCandidate();
    const result = await setUserHandle(userId, handle);
    if (result.ok) return result;
    if (result.error !== "This handle is already taken.") {
      return result;
    }
  }

  const fallback = `${TEMPORARY_HANDLE_PREFIX}${randomBytes(4).toString("hex")}`;
  return setUserHandle(userId, fallback);
}