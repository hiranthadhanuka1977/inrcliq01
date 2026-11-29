"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { dateKeyFromBookingWhen } from "@/lib/calendar-date";

export type InboxBooking = {
  id: string;
  reference: string;
  status: string;
  statusLabel: string;
  requestLabel: string;
  requesterName: string;
  totalLabel: string;
  deliverBy: string | null;
  requestedForAt: string | null;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function whenLabel(booking: InboxBooking) {
  const raw = booking.requestedForAt || booking.deliverBy;
  if (!raw) return "No date";
  const key = dateKeyFromBookingWhen(raw);
  if (!key) return raw;
  const [year, month, day] = key.split("-");
  return `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`;
}

type InboxFilter = "review" | "active" | "done" | "all";

function bucket(status: string): Exclude<InboxFilter, "all"> {
  if (status === "RECEIVED") return "review";
  if (status === "DECLINED" || status === "CANCELLED" || status === "DELIVERED") return "done";
  return "active";
}

const FILTERS: Array<{ id: InboxFilter; label: string }> = [
  { id: "review", label: "Needs a decision" },
  { id: "active", label: "In progress" },
  { id: "done", label: "Finished" },
  { id: "all", label: "All" },
];

export function RequestInbox({
  bookings,
  detailsBase,
}: {
  bookings: InboxBooking[];
  detailsBase: string;
}) {
  const router = useRouter();
  const [rows, setRows] = useState(bookings);
  const [declining, setDeclining] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<InboxFilter>(
    bookings.some((booking) => booking.status === "RECEIVED") ? "review" : "all",
  );

  async function act(id: string, action: "accept" | "decline") {
    setBusy(id);
    setError("");
    try {
      const response = await fetch(`/api/seller/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "decline" ? { action, reason } : { action }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        status?: string;
        statusLabel?: string;
      } | null;
      if (!response.ok) {
        setError(data?.error || "Unable to update this request.");
        return;
      }
      setRows((current) =>
        current.map((row) =>
          row.id === id
            ? { ...row, status: data?.status || row.status, statusLabel: data?.statusLabel || row.statusLabel }
            : row,
        ),
      );
      setDeclining(null);
      setReason("");
      router.refresh();
    } catch {
      setError("Unable to update this request.");
    } finally {
      setBusy("");
    }
  }

  if (rows.length === 0) {
    return (
      <div className="admin-panel">
        <p className="admin-empty">When a fan books, the request shows up here. You can accept it or decline it with a short reason.</p>
      </div>
    );
  }

  const counts = {
    review: rows.filter((booking) => bucket(booking.status) === "review").length,
    active: rows.filter((booking) => bucket(booking.status) === "active").length,
    done: rows.filter((booking) => bucket(booking.status) === "done").length,
    all: rows.length,
  };
  const visible = rows.filter((booking) => filter === "all" || bucket(booking.status) === filter);
  const emptyCopy =
    filter === "review"
      ? "Nothing is waiting on you. New bookings land here."
      : filter === "active"
        ? "No requests are in progress."
        : filter === "done"
          ? "No finished requests yet."
          : "No requests.";

  return (
    <>
      {error ? <p className="admin-banner admin-banner--err">{error}</p> : null}
      <div className="sr-filters" role="tablist" aria-label="Request status">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            className={filter === item.id ? "is-active" : undefined}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
            <span>{counts[item.id]}</span>
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <div className="admin-panel">
          <p className="admin-empty">{emptyCopy}</p>
        </div>
      ) : (
        <div className="sr-requests">
          {visible.map((booking) => {
            const review = booking.status === "RECEIVED";
            return (
              <article key={booking.id} className={review ? "sr-request is-review" : "sr-request"}>
                <div className="sr-request__main">
                  <div>
                    <strong>{booking.requestLabel || booking.reference}</strong>
                    <p>
                      {booking.requesterName}
                      {booking.totalLabel ? ` · ${booking.totalLabel}` : ""}
                    </p>
                    <p>{whenLabel(booking)}</p>
                  </div>
                  <span className={review ? "admin-lozenge admin-lozenge--warning" : "admin-lozenge"}>
                    {booking.statusLabel || booking.status}
                  </span>
                </div>
                <div className="sr-request__actions">
                  {review ? (
                    <>
                      <button className="admin-btn" type="button" disabled={busy === booking.id} onClick={() => void act(booking.id, "accept")}>
                        {busy === booking.id && declining !== booking.id ? "Accepting…" : "Accept"}
                      </button>
                      <button
                        className="admin-btn admin-btn--subtle"
                        type="button"
                        disabled={busy === booking.id}
                        onClick={() => {
                          setDeclining(declining === booking.id ? null : booking.id);
                          setReason("");
                          setError("");
                        }}
                      >
                        Decline
                      </button>
                    </>
                  ) : null}
                  <a className="admin-btn admin-btn--subtle" href={`${detailsBase}${booking.id}`} target="_blank" rel="noreferrer">
                    Open brief
                  </a>
                </div>
                {declining === booking.id ? (
                  <form
                    className="sr-decline"
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (!reason.trim()) {
                        setError("Add a short reason before declining.");
                        return;
                      }
                      void act(booking.id, "decline");
                    }}
                  >
                    <label>
                      Reason the fan will see
                      <input
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="Why you can't take this"
                        aria-label="Decline reason"
                      />
                    </label>
                    <button className="admin-btn admin-btn--danger" type="submit" disabled={busy === booking.id}>
                      {busy === booking.id ? "Declining…" : "Decline request"}
                    </button>
                  </form>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
