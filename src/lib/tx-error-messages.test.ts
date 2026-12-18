import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  isUserDeclinedTxError,
  parseTxErrorMessage,
  USER_DECLINED_NOTICE,
} from "./tx-error-messages";

describe("isUserDeclinedTxError", () => {
  it("recognizes a declined signature, raw or already humanized", () => {
    for (const raw of [
      "user declined to sign",
      "User rejected the request.",
      "user denied transaction signature",
      "You declined to sign the transaction.",
      "Signing request was declined",
    ]) {
      assert.equal(isUserDeclinedTxError(raw), true, raw);
    }
  });

  it("reads every other failure as a failure", () => {
    for (const raw of [
      "insufficient funds",
      "Transaction API error: 500 - SCRIPT_FAILURE",
      "No suitable collateral UTxO found",
      "",
      null,
      undefined,
    ]) {
      assert.equal(isUserDeclinedTxError(raw), false, String(raw));
    }
  });

  it("keeps the declined message apart from the failure parser", () => {
    // The status panel tests the parsed message, so parsing must not hide it.
    const parsed = parseTxErrorMessage("You declined to sign the transaction.");
    assert.equal(isUserDeclinedTxError(parsed), true);
  });
});

describe("USER_DECLINED_NOTICE", () => {
  it("says nothing was sent, and is not worded as a failure", () => {
    assert.deepEqual(USER_DECLINED_NOTICE, {
      title: "Signing canceled",
      description: "Nothing was sent. You can try again when you're ready.",
    });
    for (const text of Object.values(USER_DECLINED_NOTICE)) {
      assert.doesNotMatch(text, /fail|error/i);
    }
  });
});
