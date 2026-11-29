import { getProductReadiness, isProductActive, isProductLive } from "@/lib/seller/collection-helpers";
import {
  formatCompactMoney,
  getCategoryReadiness,
  getServiceRequestsSummaryStats,
  isServiceLive,
} from "@/lib/seller/service-requests-helpers";
import { dateKeyFromBookingWhen, toDateKey } from "@/lib/calendar-date";
import { Dashboard, type DashAction, type DashDay } from "../../components/Dashboard";
import { loadFailure } from "../../components/load-failure";
import { mainJson } from "../../lib/main";
import { getSellerProSession } from "../../lib/session";
import type { AvailabilityPayload, BookingsPayload, CollectionPayload, ServiceRequestsPayload } from "../../lib/types";

export const dynamic = "force-dynamic";

const DONE = new Set(["DECLINED", "CANCELLED", "DELIVERED"]);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function shiftKey(key: string, days: number) {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export default async function DashboardPage() {
  const session = await getSellerProSession();
  if (!session) return null;

  try {
    const [collection, requests, bookingsPayload, availability] = await Promise.all([
      mainJson<CollectionPayload>("/api/seller/collection"),
      mainJson<ServiceRequestsPayload>("/api/seller/service-requests"),
      mainJson<BookingsPayload>("/api/seller/bookings"),
      mainJson<AvailabilityPayload>("/api/seller/availability"),
    ]);

    const bookings = bookingsPayload.bookings;
    const requestStats = getServiceRequestsSummaryStats(requests.content, bookings, requests.slug);
    const waiting = bookings.filter((booking) => booking.status === "RECEIVED");
    const active = bookings.filter((booking) => booking.status !== "RECEIVED" && !DONE.has(booking.status));
    const liveProducts = collection.products.filter((product) => isProductLive(product)).length;
    const unfinishedProducts = collection.products.filter((product) => {
      const status = getProductReadiness(product).status;
      return status === "needs_setup" || status === "draft";
    }).length;
    const unfinishedCategories = requests.content.categories.filter((category) => {
      const status = getCategoryReadiness(category).status;
      return status === "empty" || status === "needs_setup" || status === "draft";
    }).length;
    const liveOfferings = requests.content.categories.reduce(
      (sum, category) => sum + category.services.filter((service) => isServiceLive(service)).length,
      0,
    );
    const today = toDateKey(new Date());
    const weekEnd = shiftKey(today, 6);
    const thisWeek = bookings.filter((booking) => {
      if (DONE.has(booking.status)) return false;
      const key = dateKeyFromBookingWhen(booking.requestedForAt || booking.deliverBy);
      return Boolean(key && key >= today && key <= weekEnd);
    });
    const blocked = availability.dates?.length ?? 0;
    const introMissing = requests.content.intro.every((line) => !line.trim());

    const actions: DashAction[] = [];
    if (waiting.length > 0) {
      const names = [...new Set(waiting.map((booking) => booking.requesterName).filter(Boolean))].slice(0, 2);
      actions.push({
        href: "/seller-pro/service-requests?section=requests",
        title: waiting.length === 1 ? "1 request needs a decision" : `${waiting.length} requests need a decision`,
        detail: names.length > 0 ? `From ${names.join(" and ")}.` : "Accept one, or decline it with a short reason.",
        go: "Open requests",
      });
    }
    if (active.length > 0) {
      actions.push({
        href: "/seller-pro/service-requests?section=requests",
        title: active.length === 1 ? "1 request is in progress" : `${active.length} requests are in progress`,
        detail: "These are accepted and still need to be delivered.",
        go: "See progress",
      });
    }
    if (thisWeek.length > 0) {
      actions.push({
        href: "/seller-pro/service-requests",
        title: thisWeek.length === 1 ? "1 request is booked this week" : `${thisWeek.length} requests are booked this week`,
        detail: "Check the days before you block time off.",
        go: "Open calendar",
      });
    }
    if (unfinishedProducts > 0) {
      actions.push({
        href: "/seller-pro/collection?filter=draft",
        title: unfinishedProducts === 1 ? "1 product still needs setup" : `${unfinishedProducts} products still need setup`,
        detail: "Finish price, photos, and delivery so fans can buy them.",
        go: "Open collection",
      });
    }
    if (unfinishedCategories > 0) {
      actions.push({
        href: "/seller-pro/service-requests?section=offerings",
        title:
          unfinishedCategories === 1
            ? "1 category is not ready to book"
            : `${unfinishedCategories} categories are not ready to book`,
        detail: "Add a priced offering, or finish the ones already started.",
        go: "Open offerings",
      });
    }
    if (introMissing) {
      actions.push({
        href: "/seller-pro/service-requests?section=page",
        title: "Write what fans read first",
        detail: "A short introduction sits above your categories on the request page.",
        go: "Edit page",
      });
    }
    if (!collection.enabled && liveProducts > 0) {
      actions.push({
        href: "/seller-pro/collection?section=storefront",
        title: "Your collection is hidden",
        detail: "Live products stay off your profile until you show the storefront.",
        go: "Show collection",
      });
    }
    if (!requests.enabled && liveOfferings > 0) {
      actions.push({
        href: "/seller-pro/service-requests?section=page",
        title: "Service requests are hidden",
        detail: "Turn the page on when you are ready for fans to book you.",
        go: "Show page",
      });
    }
    if (actions.length === 0) {
      actions.push(
        {
          href: "/seller-pro/collection/products/new",
          title: "Nothing is waiting on you",
          detail: "Add another product, or block days you cannot take a request.",
          go: "Add a product",
        },
        {
          href: "/seller-pro/service-requests",
          title: "Check the month",
          detail: blocked > 0 ? `${blocked} days are already blocked.` : "Block days you are away so fans cannot book them.",
          go: "Open calendar",
        },
      );
    }

    const now = new Date();
    const year = now.getFullYear();
    const monthIndex = now.getMonth();
    const todayNumber = now.getDate();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    const opened: DashDay[] = Array.from({ length: daysInMonth }, (_, index) => ({
      day: index + 1,
      count: 0,
      future: index + 1 > todayNumber,
    }));
    for (const booking of bookings) {
      if (!booking.createdAt) continue;
      const created = new Date(booking.createdAt);
      if (Number.isNaN(created.getTime())) continue;
      if (created.getFullYear() !== year || created.getMonth() !== monthIndex) continue;
      const slot = opened[created.getDate() - 1];
      if (slot) slot.count += 1;
    }
    const bookedDays = new Set<string>();
    for (const booking of bookings) {
      if (booking.status === "DECLINED" || booking.status === "CANCELLED") continue;
      const key = dateKeyFromBookingWhen(booking.requestedForAt || booking.deliverBy);
      if (key?.startsWith(monthPrefix)) bookedDays.add(key);
    }
    const blockedDays = new Set(
      (availability.dates ?? []).filter((key) => key.startsWith(monthPrefix) && !bookedDays.has(key)),
    );
    let live = 0;
    let draft = 0;
    let paused = 0;
    for (const product of collection.products) {
      if (!isProductActive(product)) paused += 1;
      else if (isProductLive(product)) live += 1;
      else draft += 1;
    }
    const delivered = bookings.filter((booking) => booking.status === "DELIVERED").length;
    const closed = bookings.filter((booking) => booking.status === "DECLINED" || booking.status === "CANCELLED").length;
    const firstName = session.name.trim().split(/\s+/)[0] || "Seller";

    return (
      <Dashboard
        firstName={firstName}
        stats={[
          {
            href: "/seller-pro/service-requests?section=requests",
            label: "Needs a decision",
            value: String(waiting.length),
            hint: waiting.length > 0 ? "Accept or decline" : "Inbox clear",
          },
          {
            href: "/seller-pro/service-requests?section=requests",
            label: "In progress",
            value: String(active.length),
            hint: "Accepted, not delivered",
          },
          {
            href: "/seller-pro/service-requests",
            label: "This week",
            value: String(thisWeek.length),
            hint: blocked === 1 ? "1 day blocked" : `${blocked} days blocked`,
          },
          {
            href: "/seller-pro/service-requests?section=requests",
            label: "Earnings",
            value: formatCompactMoney(requestStats.earnings, requestStats.currency),
            hint: "From accepted requests",
          },
          {
            href: "/seller-pro/collection",
            label: "Live products",
            value: String(liveProducts),
            hint:
              collection.products.length === 0
                ? "None listed yet"
                : `${collection.products.length} in the collection`,
          },
          {
            href: "/seller-pro/service-requests?section=offerings",
            label: "Live offerings",
            value: String(requestStats.liveOfferings),
            hint:
              requestStats.activeCategories === 1
                ? "1 live category"
                : `${requestStats.activeCategories} live categories`,
          },
        ]}
        actions={actions.slice(0, 6)}
        month={{
          label: `${MONTHS[monthIndex]} ${year}`,
          total: opened.reduce((sum, bar) => sum + bar.count, 0),
          bars: opened,
        }}
        requests={[
          { label: "Needs a decision", value: waiting.length, color: "#f5c56b" },
          { label: "In progress", value: active.length, color: "#1558c0" },
          { label: "Delivered", value: delivered, color: "#216e4e" },
          { label: "Closed", value: closed, color: "#b6c2cf" },
        ]}
        collection={[
          { label: "Live", value: live, color: "#216e4e" },
          { label: "In progress", value: draft, color: "#1558c0" },
          { label: "Paused", value: paused, color: "#b6c2cf" },
        ]}
        calendar={[
          { label: "Booked", value: bookedDays.size, color: "#1558c0" },
          { label: "Blocked", value: blockedDays.size, color: "#f5c56b" },
          {
            label: "Open",
            value: Math.max(0, daysInMonth - bookedDays.size - blockedDays.size),
            color: "#dfe1e6",
          },
        ]}
      />
    );
  } catch (error) {
    return loadFailure(error, "Dashboard");
  }
}
