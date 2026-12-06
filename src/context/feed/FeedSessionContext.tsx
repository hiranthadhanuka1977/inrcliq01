"use client";

import { createContext, useContext } from "react";

type FeedSessionValue = {
  userId: string | null;
  firstName: string | null;
  avatarUrl: string | null;
  avatarColor: string | null;
  verified: boolean;
  isGuardian: boolean;
  showFamilyCircleNav: boolean;
  profileHref: string | null;
};

const FeedSessionContext = createContext<FeedSessionValue>({
  userId: null,
  firstName: null,
  avatarUrl: null,
  avatarColor: null,
  verified: false,
  isGuardian: false,
  showFamilyCircleNav: false,
  profileHref: null,
});

export function FeedSessionProvider({
  userId = null,
  firstName,
  avatarUrl = null,
  avatarColor = null,
  verified = false,
  isGuardian = false,
  showFamilyCircleNav = false,
  profileHref = null,
  children,
}: {
  userId?: string | null;
  firstName: string | null;
  avatarUrl?: string | null;
  avatarColor?: string | null;
  verified?: boolean;
  isGuardian?: boolean;
  showFamilyCircleNav?: boolean;
  profileHref?: string | null;
  children: React.ReactNode;
}) {
  return (
    <FeedSessionContext.Provider
      value={{
        userId,
        firstName,
        avatarUrl,
        avatarColor,
        verified,
        isGuardian,
        showFamilyCircleNav,
        profileHref,
      }}
    >
      {children}
    </FeedSessionContext.Provider>
  );
}

export function useFeedSession() {
  return useContext(FeedSessionContext);
}
