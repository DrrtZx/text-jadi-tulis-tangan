"use client";

import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import React, { createContext, useContext, useEffect, useState } from "react";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";
import type { EntitlementsResponse, PlanTier, SessionUser } from "@/lib/types";

interface SessionContextValue {
  user: SessionUser | null;
  loading: boolean;
  entitlements: EntitlementsResponse | null;
  signInDemo: (email: string, provider: "google" | "email", planCode?: PlanTier) => Promise<void>;
  signOutDemo: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue>({
  user: null,
  loading: true,
  entitlements: null,
  signInDemo: async () => {},
  signOutDemo: async () => {},
  refreshAuth: async () => {},
});

interface ThemeContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

interface LocaleContextValue {
  locale: Locale;
  copy: Dictionary;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  copy: getDictionary("en"),
});

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <LocaleContext.Provider value={{ locale, copy: getDictionary(locale) }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function useAuthSession() {
  return useContext(SessionContext);
}

function AuthAndEntitlementsProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const sessionQuery = useQuery({
    queryKey: ["auth-session"],
    queryFn: async () => {
      const res = await fetch("/api/auth/session");
      if (!res.ok) return null;
      const data = (await res.json()) as { user?: SessionUser } | null;
      return data?.user ?? null;
    },
    staleTime: 60_000,
  });

  const entitlementsQuery = useQuery({
    queryKey: ["entitlements", sessionQuery.data?.id ?? "anon", sessionQuery.data?.planCode ?? "FREE"],
    queryFn: async () => {
      const res = await fetch("/api/entitlements");
      if (!res.ok) return null;
      return (await res.json()) as EntitlementsResponse;
    },
    staleTime: 30_000,
  });

  const refreshAuth = async () => {
    await queryClient.invalidateQueries({ queryKey: ["auth-session"] });
    await queryClient.invalidateQueries({ queryKey: ["entitlements"] });
  };

  const signInDemo = async (
    email: string,
    provider: "google" | "email",
    planCode: PlanTier = "STARTER",
  ) => {
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, provider, planCode }),
    });
    await refreshAuth();
  };

  const signOutDemo = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    await refreshAuth();
  };

  return (
    <SessionContext.Provider
      value={{
        user: sessionQuery.data ?? null,
        loading: sessionQuery.isLoading,
        entitlements: entitlementsQuery.data ?? null,
        signInDemo,
        signOutDemo,
        refreshAuth,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, refetchOnWindowFocus: false },
        },
      }),
  );
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("scriptsheet-theme");
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch {
      // Ignore.
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("scriptsheet-theme", next);
    } catch {
      // Ignore.
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <AuthAndEntitlementsProvider>{children}</AuthAndEntitlementsProvider>
      </ThemeContext.Provider>
    </QueryClientProvider>
  );
}
