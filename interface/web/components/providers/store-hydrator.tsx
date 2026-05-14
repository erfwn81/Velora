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
      useAuth.persist.rehydrate();
      useChatStore.persist.rehydrate();
      useAgents.persist.rehydrate();
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
