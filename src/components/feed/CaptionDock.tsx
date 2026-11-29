"use client";

import { useEffect, useState } from "react";
import {
  CAPTION_SAMPLE_LINES,
  setCaptionsEnabled,
  useCaptionDockOpen,
  useCaptionTarget,
} from "@/lib/feed/captions";

export default function CaptionDock() {
  const open = useCaptionDockOpen();
  const target = useCaptionTarget();
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    setLineIndex(0);
  }, [target?.id]);

  useEffect(() => {
    if (!open) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setLineIndex((current) => (current + 1) % CAPTION_SAMPLE_LINES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [open, target?.id]);

  if (!open || !target) return null;

  const line = CAPTION_SAMPLE_LINES[lineIndex] ?? CAPTION_SAMPLE_LINES[0];

  return (
    <div className="caption-dock" role="region" aria-label="Closed captions">
      <p className="caption-dock__kicker">Sample captions</p>
      <p className="caption-dock__line" aria-live="polite">
        {line}
      </p>
      <p className="caption-dock__source">{target.label}</p>
      <button type="button" className="caption-dock__off" onClick={() => setCaptionsEnabled(false)}>
        Turn off
      </button>
    </div>
  );
}
