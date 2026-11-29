"use client";

import { useSyncExternalStore } from "react";

export type CaptionTarget = {
  id: string;
  label: string;
};

/** Placeholder lines until a post has a real caption track. */
export const CAPTION_SAMPLE_LINES = [
  "This is a sample caption while the clip is playing.",
  "Closed captions will sit here once a real track is added.",
  "The line changes with the clip so you can read along.",
  "Turn captions off from this bar, or from the CC icon on the tile.",
];

let enabled = false;
let target: CaptionTarget | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getCaptionsEnabled() {
  return enabled;
}

export function setCaptionsEnabled(next: boolean) {
  if (enabled === next) return;
  enabled = next;
  emit();
}

export function getCaptionTarget() {
  return target;
}

export function setCaptionTarget(next: CaptionTarget) {
  if (target?.id === next.id && target.label === next.label) return;
  target = next;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCaptionsEnabled() {
  return useSyncExternalStore(subscribe, getCaptionsEnabled, () => false);
}

export function useCaptionTarget() {
  return useSyncExternalStore(subscribe, getCaptionTarget, () => null);
}

export function useCaptionDockOpen() {
  const on = useCaptionsEnabled();
  const current = useCaptionTarget();
  return on && current != null;
}
