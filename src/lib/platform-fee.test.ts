import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  computePlatformFee,
  describePlatformFee,
  platformFeeDeduction,
} from "./platform-fee";

const ADA = 1_000_000;

describe("computePlatformFee", () => {
  it("charges the 1 ADA minimum when the rate gives less", () => {
    // The claim on preprod that this rule was checked against: 2 ADA at 5%.
    assert.equal(computePlatformFee([2 * ADA], 0.05), 1 * ADA);
  });

  it("charges the project's rate above the minimum", () => {
    assert.equal(computePlatformFee([100 * ADA], 0.05), 5 * ADA);
    assert.equal(computePlatformFee([200 * ADA], 0.01), 2 * ADA);
  });

  it("applies the minimum to each reward, not to their sum", () => {
    assert.equal(
      computePlatformFee([2 * ADA, 2 * ADA, 2 * ADA], 0.05),
      3 * ADA,
    );
  });

  it("adds nothing for a reward the caller could not find", () => {
    assert.equal(computePlatformFee([0, 100 * ADA], 0.05), 5 * ADA);
  });

  it("is unknown, not 0, when there are rewards and no rate", () => {
    assert.equal(computePlatformFee([2 * ADA], undefined), null);
    assert.equal(computePlatformFee([], undefined), 0);
  });
});

describe("platform fee wording", () => {
  it("states the project's rate and the minimum", () => {
    assert.equal(
      describePlatformFee(0.05),
      "5% of each reward, at least 1 ADA",
    );
    assert.equal(
      platformFeeDeduction(0.025),
      "a platform fee of 2.5%, or 1 ADA if that's more",
    );
  });

  it("states no rate when it is unknown", () => {
    assert.equal(describePlatformFee(undefined), null);
    assert.doesNotMatch(platformFeeDeduction(undefined), /%/);
  });
});
