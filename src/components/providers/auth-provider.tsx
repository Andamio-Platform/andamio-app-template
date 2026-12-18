"use client";

import { type ReactNode, useState, useEffect, type ComponentType } from "react";

/**
 * AuthProvider wrapper for Next.js App Router
 *
 * This component wraps the AndamioAuthProvider to make it compatible
 * with Next.js App Router. It dynamically imports the provider client-side
 * so the auth and wallet code stays out of the server render.
 *
 * Must be used inside WalletProvider.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [Provider, setProvider] = useState<ComponentType<{ children: ReactNode }> | null>(null);

  useEffect(() => {
    // Dynamically import AndamioAuthProvider only on client-side
    void import("~/contexts/andamio-auth-context").then((mod) => {
      setProvider(() => mod.AndamioAuthProvider);
    });
  }, []);

  // Render children without AuthProvider during SSR/loading
  if (!Provider) {
    return <>{children}</>;
  }

  return <Provider>{children}</Provider>;
}
