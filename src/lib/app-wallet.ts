import type { Asset, DataSignature } from "@meshsdk/common";
import type { BrowserWallet } from "@meshsdk/wallet";
import type { Web3Wallet } from "@utxos/sdk";

/**
 * The wallet API the app uses, whatever kind of wallet is connected.
 *
 * Addresses are always bech32 and `signTx` always returns the full signed
 * transaction, so call sites never deal with hex addresses or witness sets.
 */
export interface AppWallet {
  getBalance(): Promise<Asset[]>;
  getUsedAddresses(): Promise<string[]>;
  getChangeAddress(): Promise<string>;
  /** Sign a hex-encoded payload (CIP-30 signData) with the given bech32 address. */
  signData(address: string, payloadHex: string): Promise<DataSignature>;
  signTx(unsignedTx: string, partialSign: boolean): Promise<string>;
  submitTx(signedTx: string): Promise<string>;
}

/** A CIP-30 browser extension wallet. */
export function fromBrowserWallet(wallet: BrowserWallet): AppWallet {
  return {
    getBalance: () => wallet.getBalance(),
    getUsedAddresses: () => wallet.getUsedAddresses(),
    getChangeAddress: () => wallet.getChangeAddress(),
    signData: (address, payloadHex) => wallet.signData(payloadHex, address, false),
    signTx: (unsignedTx, partialSign) => wallet.signTx(unsignedTx, partialSign, true),
    submitTx: (signedTx) => wallet.submitTx(signedTx),
  };
}

type SocialLoginWallet = Web3Wallet["cardano"];

/** The social-login wallet from `@utxos/sdk`. */
export function fromSocialLoginWallet(wallet: SocialLoginWallet): AppWallet {
  return {
    getBalance: () => wallet.getBalanceMesh(),
    getUsedAddresses: () => wallet.getUsedAddressesBech32(),
    getChangeAddress: () => wallet.getChangeAddressBech32(),
    signData: (address, payloadHex) => wallet.signData(address, payloadHex),
    signTx: (unsignedTx, partialSign) => wallet.signTxReturnFullTx(unsignedTx, partialSign),
    submitTx: (signedTx) => wallet.submitTx(signedTx),
  };
}
