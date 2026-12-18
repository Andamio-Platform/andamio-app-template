"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Wallet } from "@meshsdk/common";
import { type AppWallet, fromBrowserWallet } from "~/lib/app-wallet";

/** localStorage key holding `{ walletName }` of the extension wallet to reconnect on load. */
const PERSIST_KEY = "mesh-wallet-persist";

interface WalletContextValue {
  wallet: AppWallet | null;
  /** Extension id (e.g. "eternl"); null when disconnected. */
  name: string | null;
  /** Bech32 change address; empty when disconnected. */
  address: string;
  connected: boolean;
  /** Enable a browser extension wallet; `persist` reconnects it after a reload. */
  connect: (walletName: string, persist: boolean) => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextValue>({
  wallet: null,
  name: null,
  address: "",
  connected: false,
  connect: async () => {
    throw new Error("WalletProvider is not mounted");
  },
  disconnect: () => undefined,
});

function readPersistedWalletName(): string | null {
  try {
    const raw = localStorage.getItem(PERSIST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { walletName?: unknown };
    return typeof parsed.walletName === "string" ? parsed.walletName : null;
  } catch {
    return null;
  }
}

function writePersistedWalletName(walletName: string | null) {
  try {
    if (walletName) {
      localStorage.setItem(PERSIST_KEY, JSON.stringify({ walletName }));
    } else {
      localStorage.removeItem(PERSIST_KEY);
    }
  } catch {
    // localStorage unavailable (private browsing): the session just isn't kept
  }
}

// `@meshsdk/wallet` is loaded on demand so it never runs during the server render.
async function enableBrowserWallet(walletName: string): Promise<AppWallet> {
  const { BrowserWallet } = await import("@meshsdk/wallet");
  return fromBrowserWallet(await BrowserWallet.enable(walletName));
}

/**
 * Holds the connected wallet for the app: a CIP-30 browser extension wallet
 * through `@meshsdk/wallet`'s BrowserWallet.
 */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<AppWallet | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  // Set once the user connects or disconnects, so a slow restore cannot override that choice.
  const userChoseWallet = useRef(false);

  // `stillWanted` is checked after the address lookup, which can take a while.
  const adopt = useCallback(
    async (next: AppWallet, nextName: string, stillWanted: () => boolean = () => true) => {
      const nextAddress = await next.getChangeAddress();
      if (!stillWanted()) return;
      setWallet(next);
      setName(nextName);
      setAddress(nextAddress);
    },
    [],
  );

  const connect = useCallback(
    async (walletName: string, persist: boolean) => {
      userChoseWallet.current = true;
      await adopt(await enableBrowserWallet(walletName), walletName);
      writePersistedWalletName(persist ? walletName : null);
    },
    [adopt],
  );

  const disconnect = useCallback(() => {
    userChoseWallet.current = true;
    setWallet(null);
    setName(null);
    setAddress("");
    writePersistedWalletName(null);
  }, []);

  // Reconnect a persisted extension wallet, unless the user has connected or
  // disconnected while the extension was still answering.
  useEffect(() => {
    const stored = readPersistedWalletName();
    if (!stored) return;
    let cancelled = false;
    void enableBrowserWallet(stored)
      .then((restored) =>
        adopt(restored, stored, () => !cancelled && !userChoseWallet.current),
      )
      .catch(() => {
        // Extension missing or refused: stay disconnected, keep the entry for next load
      });
    return () => {
      cancelled = true;
    };
  }, [adopt]);

  const value = useMemo(
    () => ({
      wallet,
      name,
      address,
      connected: wallet !== null,
      connect,
      disconnect,
    }),
    [wallet, name, address, connect, disconnect],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  return useContext(WalletContext);
}

/** Browser extension wallets installed in this browser. */
export function useWalletList(): Wallet[] {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  useEffect(() => {
    void import("@meshsdk/wallet").then(({ BrowserWallet }) => {
      setWallets(BrowserWallet.getInstalledWallets());
    });
  }, []);
  return wallets;
}
