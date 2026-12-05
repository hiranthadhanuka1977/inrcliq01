"use client";

import { useId } from "react";

export function HelpTip({ label, text }: { label: string; text: string }) {
  const tipId = useId();

  return (
    <span className="help-tip">
      <button
        type="button"
        className="help-tip__trigger"
        aria-label={`About ${label}`}
        aria-describedby={tipId}
        onMouseDown={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <svg
          className="help-tip__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      </button>
      <span className="help-tip__content" id={tipId} role="tooltip">
        {text}
      </span>
    </span>
  );
}
