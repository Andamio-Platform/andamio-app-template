/**
 * Transaction Watcher Bridge
 *
 * Thin "use client" component that bridges React context to the global
 * tx-watcher-store (which has no React dependency).
 *
 * Responsibilities:
 * - Syncs the JWT from auth context into the store on every change
 * - Clears all tracked transactions on logout
 * - Runs periodic cleanup of stale entries (every 5 minutes)
 * - Recovers pending TX registrations from localStorage on mount
 * - Refreshes contributor commitment caches when a watched task commit lands
 *
 * Does NOT wrap children in a Context — the store is accessed via import.
 *
 * @see src/stores/tx-watcher-store.ts - The global store
 * @see src/lib/pending-tx-registrations.ts - Persistence for failed registrations
 */

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useAndamioAuth } from "~/hooks/auth/use-andamio-auth";
import { txWatcherStore } from "~/stores/tx-watcher-store";
import { registerTransaction } from "~/hooks/tx/use-tx-watcher";
import { pendingTxRegistrations } from "~/lib/pending-tx-registrations";
import { buildWatcherToastConfig } from "~/lib/tx-watcher-toast-config";
import { runPendingTxRecovery } from "~/components/providers/recover-pending-transactions";
import { projectContributorKeys } from "~/hooks/api/project/use-project-contributor";

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const RECOVERY_DELAY_MS = 3_000; // Wait for app to settle before recovery

export function TxWatcherBridge({ children }: { children: ReactNode }) {
  const { jwt } = useAndamioAuth();
  const queryClient = useQueryClient();
  const prevJwtRef = useRef<string | null | undefined>(undefined);
  const recoveryRanRef = useRef(false);

  // Sync JWT into the store whenever it changes
  useEffect(() => {
    txWatcherStore.getState().updateJwt(jwt ?? null);

    // If JWT changed from something to null (logout), clear all tracked TXs
    // and reset recovery guard so next login triggers recovery
    if (prevJwtRef.current && !jwt) {
      txWatcherStore.getState().clearAll();
      recoveryRanRef.current = false;
    }

    prevJwtRef.current = jwt;
  }, [jwt]);

  // Periodic cleanup of stale transaction entries
  useEffect(() => {
    const interval = setInterval(() => {
      txWatcherStore.getState().cleanup();
    }, CLEANUP_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  // Refresh the contributor's commitment caches when a task commit lands. The
  // task page hides its commit button while this tab watches a commit; if the
  // page that started it unmounted, its own refresh never runs, and the cached
  // commitment would still read DRAFT.
  useEffect(() => {
    if (!jwt) return;
    const handled = new Set<string>();
    const unsubscribe = txWatcherStore.subscribe((state) => {
      for (const [txHash, tx] of state.transactions) {
        if (
          tx.txType === "PROJECT_CONTRIBUTOR_TASK_COMMIT" &&
          tx.status?.state === "updated" &&
          tx.recoveryContext?.kind === "project_contributor" &&
          !handled.has(txHash)
        ) {
          handled.add(txHash);
          void queryClient.invalidateQueries({ queryKey: projectContributorKeys.all });
        }
      }
    });
    return unsubscribe;
  }, [queryClient, jwt]);

  // Recover pending TX registrations from localStorage on mount
  useEffect(() => {
    if (!jwt || recoveryRanRef.current) return;
    recoveryRanRef.current = true;

    let aborted = false;
    const timer = setTimeout(() => {
      if (aborted) return;

      pendingTxRegistrations.pruneExpired();

      void runPendingTxRecovery({
        jwt,
        registerFn: registerTransaction,
        watcherRegister: txWatcherStore.getState().register,
        getPending: pendingTxRegistrations.getAll,
        removePending: pendingTxRegistrations.remove,
        buildToastConfigFn: buildWatcherToastConfig,
        toast,
        isAborted: () => aborted,
        // Reset the session guard so a subsequent mount (e.g., page refresh
        // within the same JWT session) can retry the failed entry instead
        // of waiting for logout or the 2h TTL.
        onEntryFailed: () => {
          recoveryRanRef.current = false;
        },
      });
    }, RECOVERY_DELAY_MS);

    return () => {
      aborted = true;
      clearTimeout(timer);
    };
  }, [jwt]);

  return <>{children}</>;
}
