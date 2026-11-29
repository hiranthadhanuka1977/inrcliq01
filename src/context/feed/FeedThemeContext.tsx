"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useServerInsertedHTML } from "next/navigation";
import {
  applyFeedTheme,
  defaultThemeForPath,
  FEED_THEME_BOOTSTRAP,
  persistFeedTheme,
  readStoredFeedTheme,
  type FeedTheme,
} from "@/lib/feed/theme";

type FeedThemeContextValue = {
  theme: FeedTheme;
  setTheme: (theme: FeedTheme) => void;
  toggleTheme: () => void;
};

const FeedThemeContext = createContext<FeedThemeContextValue | null>(null);

function FeedThemeBootstrap() {
  // Inject FOUC-prevention script into the SSR HTML stream outside the React
  // client tree (avoids the React 19 "script tag while rendering" warning).
  useServerInsertedHTML(() => (
    <script dangerouslySetInnerHTML={{ __html: FEED_THEME_BOOTSTRAP }} />
  ));
  return null;
}

export function FeedThemeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const [theme, setThemeState] = useState<FeedTheme>(() => defaultThemeForPath(pathname));

  useEffect(() => {
    const initial = readStoredFeedTheme(pathname);
    setThemeState(initial);
    applyFeedTheme(initial);
  }, [pathname]);

  const setTheme = useCallback((next: FeedTheme) => {
    setThemeState(next);
    persistFeedTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: FeedTheme = current === "dark" ? "light" : "dark";
      persistFeedTheme(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  return (
    <FeedThemeContext.Provider value={value}>
      <FeedThemeBootstrap />
      {children}
    </FeedThemeContext.Provider>
  );
}

const fallbackTheme: FeedThemeContextValue = {
  theme: "light",
  setTheme: (next) => persistFeedTheme(next),
  toggleTheme: () => {
    const current = readStoredFeedTheme();
    persistFeedTheme(current === "dark" ? "light" : "dark");
  },
};

export function useFeedTheme() {
  return useContext(FeedThemeContext) ?? fallbackTheme;
}
