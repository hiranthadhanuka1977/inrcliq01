"use client";

import { useSyncExternalStore } from "react";

/** One mute choice for feed previews and the post viewer. Starts muted. Not saved after a reload. */
let muted = true;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getFeedPreviewMuted() {
  return muted;
}

export function setFeedPreviewMuted(next: boolean) {
  if (muted === next) return;
  muted = next;
  emit();
}

export function subscribeFeedPreviewMuted(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useFeedPreviewMuted() {
  return useSyncExternalStore(subscribeFeedPreviewMuted, getFeedPreviewMuted, () => true);
}
