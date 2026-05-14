"use client";

import { useEffect } from "react";

/**
 * With `skipHydration: true` on the zustand persist stores, hydration
 * doesn't happen automatically — it has to be triggered on the client
 * after mount. We import the stores dynamically here so the layout's
 * server-rendered import graph stays as small as possible.
 */
export function StoreHydrator() {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ useAuth }, { useChatStore }, { useAgents }] = await Promise.all([
        import("@/lib/auth-store"),
        import("@/lib/chat-store"),
        import("@/lib/agents-store"),
      ]);
      if (cancelled) return;
      await Promise.all([
        useAuth.persist.rehydrate(),
        useChatStore.persist.rehydrate(),
        useAgents.persist.rehydrate(),
      ]);
      // If a store somehow didn't fire onRehydrateStorage, still flip the
      // hydrated flag so guarded UI doesn't deadlock.
      if (!useAuth.getState().hasHydrated) useAuth.setState({ hasHydrated: true });
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
