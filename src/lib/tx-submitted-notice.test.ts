import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { TX_SUBMITTED_NOTICE } from "./tx-submitted-notice";

describe("TX_SUBMITTED_NOTICE", () => {
  it("says what a sent transaction is waiting for", () => {
    assert.deepEqual(TX_SUBMITTED_NOTICE, {
      title: "Transaction submitted",
      waiting: "Waiting for confirmation. This usually takes 20–60 seconds.",
      untracked: "Check its status in the explorer.",
    });
  });

  it("never claims success before the transaction confirms", () => {
    for (const text of Object.values(TX_SUBMITTED_NOTICE)) {
      assert.doesNotMatch(text, /success|complete|published|claimed/i);
    }
  });
});
