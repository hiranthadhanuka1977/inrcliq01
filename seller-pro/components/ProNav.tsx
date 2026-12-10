"use client";

import { usePathname, useSearchParams } from "next/navigation";

const ITEMS = [
  { id: "dashboard", label: "Dashboard", href: "/seller-pro" },
  { id: "collection", label: "Collection", href: "/seller-pro/collection" },
  { id: "calendar", label: "Calendar", href: "/seller-pro/service-requests" },
  { id: "requests", label: "Special Requests", href: "/seller-pro/service-requests?section=requests" },
] as const;

export default function ProNav() {
  const path = usePathname();
  const section = useSearchParams().get("section");
  const onCollection = path.startsWith("/seller-pro/collection");
  const onService = path.startsWith("/seller-pro/service-requests");
  const onCalendar = onService && !path.includes("/categories") && (!section || section === "calendar");
  const onRequests = onService && !onCalendar;

  return (
    <nav className="admin-nav" aria-label="Seller Tools">
      {ITEMS.map((item) => {
        const active =
          item.id === "dashboard"
            ? !onCollection && !onService
            : item.id === "collection"
              ? onCollection
              : item.id === "calendar"
                ? onCalendar
                : onRequests;
        return (
          <a
            key={item.id}
            className={active ? "is-active" : undefined}
            href={item.href}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
