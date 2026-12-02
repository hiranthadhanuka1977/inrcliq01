"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { EmailChangeVerifyNoticeButton } from "@/components/feed/account/EmailChangeVerifyNoticeButton";
import { PasswordOtpNoticeButton } from "@/components/feed/account/PasswordOtpNoticeButton";
import ThemeSwitcher from "@/components/feed/ThemeSwitcher";
import CreatePostModal from "@/components/feed/account/CreatePostModal";
import { useFeedSession } from "@/context/feed/FeedSessionContext";
import { useFeedTheme } from "@/context/feed/FeedThemeContext";
import { NavIcon, type NavIconName } from "@/lib/feed/nav-icons";

const SELLER_PROMO_DISMISS_KEY = "inrcliq:seller-tools-promo-dismissed";

const navItems: {
  label: string;
  href: string;
  icon: NavIconName;
  badge?: string;
  blank?: boolean;
}[] = [
  { label: "Home", href: "/feed", icon: "home" },
  { label: "Messages", href: "/feed/messages", icon: "messages" },
  { label: "Snaps", href: "/feed/snaps", icon: "snaps" },
  { label: "Photos", href: "/feed/photos", icon: "photos" },
  { label: "Videos", href: "/feed/videos", icon: "videos" },
  { label: "Audio", href: "/feed/audio", icon: "audio" },
  { label: "Explore", href: "#", icon: "explore" },
  { label: "Saved", href: "/feed/saved", icon: "saved" },
  { label: "Purchases", href: "#", icon: "purchases" },
  { label: "Calendar", href: "/feed/bookings", icon: "bookings" },
  { label: "Seller Tools", href: "/seller", icon: "seller" as const },
];

const familyCenterNavItem = {
  label: "Family Circle",
  href: "/family-circle",
  icon: "family-circle" as const,
};

const creatorStudioNavItem = {
  label: "Creator Studio",
  href: "/api/studio/launch",
  icon: "studio" as const,
  blank: true,
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/feed") {
    return pathname === "/feed" || pathname === "/feed/";
  }

  if (href === "/seller") {
    return pathname === "/seller" || pathname.startsWith("/seller/");
  }

  if (href === "/family-circle") {
    return pathname === "/family-circle" || pathname.startsWith("/family-circle/");
  }

  if (href === "#") {
    return false;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function LeftNav({ firstName }: { firstName?: string | null } = {}) {
  const pathname = usePathname();
  const {
    userId,
    firstName: sessionFirstName,
    avatarUrl,
    avatarColor,
    verified,
    isGuardian,
    profileHref,
  } = useFeedSession();
  const sellerPromoStorageKey = userId
    ? `${SELLER_PROMO_DISMISS_KEY}:${userId}`
    : SELLER_PROMO_DISMISS_KEY;
  const [sellerPromoVisible, setSellerPromoVisible] = useState(false);
  const visibleNavItems = useMemo(() => {
    const items = [...navItems];
    const sellerIndex = items.findIndex((item) => item.label === "Seller Tools");
    const insertAt = sellerIndex + 1;
    if (isGuardian) {
      items.splice(insertAt, 0, familyCenterNavItem, creatorStudioNavItem);
    } else {
      items.splice(insertAt, 0, creatorStudioNavItem);
    }
    return items;
  }, [isGuardian]);
  const { theme, toggleTheme } = useFeedTheme();
  const displayName = (firstName?.trim() || sessionFirstName?.trim() || "You");
  const avatarInitial = displayName === "You" ? "Y" : displayName.charAt(0).toUpperCase();
  const avatarAccent = avatarColor?.trim() || "#0d9488";
  const [messagesUnread, setMessagesUnread] = useState(0);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (verified) {
      setSellerPromoVisible(false);
      return;
    }
    try {
      setSellerPromoVisible(localStorage.getItem(sellerPromoStorageKey) !== "1");
    } catch {
      setSellerPromoVisible(true);
    }
  }, [verified, sellerPromoStorageKey]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/feed/messages", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { unreadTotal?: number } | null) => {
        if (!cancelled && data?.unreadTotal != null) {
          setMessagesUnread(Number(data.unreadTotal) || 0);
        }
      })
      .catch(() => {
        // Badge stays at 0 when offline/unauthenticated.
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  function dismissSellerPromo() {
    try {
      localStorage.setItem(sellerPromoStorageKey, "1");
    } catch {
      // ignore storage failures
    }
    setSellerPromoVisible(false);
  }

  useEffect(() => {
    if (!profileMenuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  async function handleLogout() {
    if (logoutLoading) return;

    setLogoutLoading(true);
    setProfileMenuOpen(false);

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      const data = await response.json();

      if (!response.ok) {
        setLogoutLoading(false);
        return;
      }

      window.location.assign(data.redirectTo ?? "/");
    } catch {
      setLogoutLoading(false);
    }
  }

  return (
    <aside className="left-nav">
      <div className="left-nav__body">
        <div className="left-nav__header">
          <div className="brand">
            <Link href="/feed" style={{ color: "inherit", textDecoration: "none" }}>
              INRCLIQ<span className="dot">.</span>
            </Link>
          </div>
          <div className="left-nav__header-actions">
            <ThemeSwitcher />
            <EmailChangeVerifyNoticeButton />
            <PasswordOtpNoticeButton />
          </div>
        </div>
        <nav>
          {visibleNavItems.map((item, index) => {
            const showTopDivider = item.label === "Snaps";
            const showBottomDivider = item.label === "Audio";
            const active = isActive(pathname, item.href);
            const badge =
              item.href === "/feed/messages" && messagesUnread > 0
                ? String(messagesUnread)
                : "badge" in item
                  ? item.badge
                  : undefined;

            return (
              <div key={item.label}>
                {showTopDivider ? <hr className="nav-separator" /> : null}
                {item.blank ? (
                  <a
                    className={`nav-item${active ? " active" : ""}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="nav-item__label">
                      <span className={`nav-icon${item.icon === "home" ? " nav-icon--home" : ""}`} aria-hidden="true">
                        <NavIcon name={item.icon} />
                      </span>
                      <span className="nav-item__text">
                        {item.label}
                        {badge ? <span className="badge">{badge}</span> : null}
                      </span>
                    </span>
                  </a>
                ) : (
                  <Link
                    className={`nav-item${active ? " active" : ""}`}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="nav-item__label">
                      <span className={`nav-icon${item.icon === "home" ? " nav-icon--home" : ""}`} aria-hidden="true">
                        <NavIcon name={item.icon} />
                      </span>
                      <span className="nav-item__text">
                        {item.label}
                        {badge ? <span className="badge">{badge}</span> : null}
                      </span>
                    </span>
                  </Link>
                )}
                {showBottomDivider && index < visibleNavItems.length - 1 ? (
                  <hr className="nav-separator" />
                ) : null}
              </div>
            );
          })}
        </nav>
      </div>

      {!verified && sellerPromoVisible ? (
        <div className="nav-promo">
          <div className="nav-promo__card" role="region" aria-label="Seller tools">
            <button
              type="button"
              className="nav-promo__close"
              aria-label="Close Seller Tools intro"
              onClick={dismissSellerPromo}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <div className="nav-promo__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3v18h18" />
                <path d="M7 16l4-5 4 3 5-7" />
              </svg>
            </div>
            <h3 className="nav-promo__title">Seller Tools</h3>
            <p className="nav-promo__text">
              Open Seller Tools to manage your storefront — or learn how to get verified.
            </p>
            <Link href="/seller" className="btn btn--outline-brand btn--sm btn--block nav-promo__btn">
              Open Seller Tools
            </Link>
          </div>
        </div>
      ) : null}

      <div className="nav-create">
        <button
          type="button"
          className="nav-create__btn"
          aria-haspopup="dialog"
          aria-expanded={createOpen}
          onClick={() => setCreateOpen(true)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Create
        </button>
      </div>

      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        firstName={firstName?.trim() || sessionFirstName?.trim() || null}
        verified={verified}
      />

      <div className="nav-profile" ref={profileMenuRef}>
        <Link href={profileHref ?? "/feed/me"} className="nav-profile__link">
          <span
            className="nav-profile__avatar"
            style={{ "--story-color": avatarAccent } as React.CSSProperties}
            aria-hidden="true"
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="" width={36} height={36} />
            ) : (
              avatarInitial
            )}
          </span>
          <span className="nav-profile__info">
            <span className="nav-profile__name">{displayName}</span>
            <span className="nav-profile__meta">Your profile</span>
          </span>
        </Link>
        <div className="nav-profile__menu-wrap">
          <button
            type="button"
            className="nav-profile__menu"
            aria-label="Account menu"
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
            onClick={() => setProfileMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="5" r="1.75" />
              <circle cx="12" cy="12" r="1.75" />
              <circle cx="12" cy="19" r="1.75" />
            </svg>
          </button>
          {profileMenuOpen ? (
            <div className="nav-profile__dropdown" role="menu" aria-label="Account menu">
              <Link
                href="/feed/me"
                className="nav-profile__dropdown-item"
                role="menuitem"
                onClick={() => setProfileMenuOpen(false)}
              >
                Profile
              </Link>
              <button
                type="button"
                className="nav-profile__dropdown-item"
                role="menuitem"
                onClick={() => {
                  toggleTheme();
                  setProfileMenuOpen(false);
                }}
              >
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
              <Link
                href="/feed/me/settings"
                className="nav-profile__dropdown-item"
                role="menuitem"
                onClick={() => setProfileMenuOpen(false)}
              >
                Settings
              </Link>
              <div className="nav-profile__dropdown-separator" role="separator" />
              <button
                type="button"
                className="nav-profile__dropdown-item"
                role="menuitem"
                disabled={logoutLoading}
                onClick={() => void handleLogout()}
              >
                {logoutLoading ? "Logging out…" : "Logout"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
