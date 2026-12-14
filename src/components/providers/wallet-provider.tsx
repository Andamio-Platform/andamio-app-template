"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Wallet } from "@meshsdk/common";
import type { Web3Wallet } from "@utxos/sdk";
import { type AppWallet, fromBrowserWallet, fromSocialLoginWallet } from "~/lib/app-wallet";

/** Wallet name reported for a social-login wallet. */
export const SOCIAL_LOGIN_WALLET_NAME = "Mesh Web3 Services";

/** localStorage key holding `{ walletName }` of the extension wallet to reconnect on load. */
const PERSIST_KEY = "mesh-wallet-persist";

interface WalletContextValue {
  wallet: AppWallet | null;
  /** Extension id (e.g. "eternl") or SOCIAL_LOGIN_WALLET_NAME; null when disconnected. */
  name: string | null;
  /** Bech32 change address; empty when disconnected. */
  address: string;
  connected: boolean;
  /** Enable a browser extension wallet; `persist` reconnects it after a reload. */
  connect: (walletName: string, persist: boolean) => Promise<void>;
  /** Use the wallet from a social login. It is not kept across reloads. */
  connectSocialLogin: (wallet: Web3Wallet["cardano"]) => Promise<void>;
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
  connectSocialLogin: async () => {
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
 * Holds the connected wallet for the app. Extension wallets go through
 * `@meshsdk/wallet`'s BrowserWallet; social login through `@utxos/sdk`.
 */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<AppWallet | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [address, setAddress] = useState("");

  const adopt = useCallback(async (next: AppWallet, nextName: string) => {
    const nextAddress = await next.getChangeAddress();
    setWallet(next);
    setName(nextName);
    setAddress(nextAddress);
  }, []);

  const connect = useCallback(
    async (walletName: string, persist: boolean) => {
      await adopt(await enableBrowserWallet(walletName), walletName);
      writePersistedWalletName(persist ? walletName : null);
    },
    [adopt],
  );

  const connectSocialLogin = useCallback(
    async (socialWallet: Web3Wallet["cardano"]) => {
      await adopt(fromSocialLoginWallet(socialWallet), SOCIAL_LOGIN_WALLET_NAME);
      writePersistedWalletName(null);
    },
    [adopt],
  );

  const disconnect = useCallback(() => {
    setWallet(null);
    setName(null);
    setAddress("");
    writePersistedWalletName(null);
  }, []);

  // Reconnect a persisted extension wallet. A social-login session cannot be
  // restored without the login popup, so a stored one is cleared.
  useEffect(() => {
    const stored = readPersistedWalletName();
    if (!stored) return;
    if (stored === SOCIAL_LOGIN_WALLET_NAME) {
      writePersistedWalletName(null);
      return;
    }
    let cancelled = false;
    void enableBrowserWallet(stored)
      .then(async (restored) => {
        if (!cancelled) await adopt(restored, stored);
      })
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
      connectSocialLogin,
      disconnect,
    }),
    [wallet, name, address, connect, connectSocialLogin, disconnect],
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
