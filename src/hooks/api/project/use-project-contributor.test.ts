import { describe, it } from "node:test";
import assert from "node:assert/strict";

import type { ContributorCommitmentItem } from "~/types/generated";
import {
  normalizeProjectCommitmentStatus,
  transformContributorCommitment,
} from "./use-project-contributor";

describe("normalizeProjectCommitmentStatus", () => {
  it("keeps each commitment_status value", () => {
    for (const status of [
      "DRAFT",
      "COMMITTED",
      "ACCEPTED",
      "REFUSED",
      "DENIED",
      "REWARDED",
      "ABANDONED",
    ]) {
      assert.equal(normalizeProjectCommitmentStatus(status), status);
    }
  });

  it("uppercases on_chain_status values", () => {
    assert.equal(normalizeProjectCommitmentStatus("committed"), "COMMITTED");
    assert.equal(normalizeProjectCommitmentStatus("accepted"), "ACCEPTED");
    assert.equal(normalizeProjectCommitmentStatus("refused"), "REFUSED");
    assert.equal(normalizeProjectCommitmentStatus("denied"), "DENIED");
    assert.equal(normalizeProjectCommitmentStatus("abandoned"), "ABANDONED");
  });

  it("maps on_chain_status pending (nothing on chain) to DRAFT", () => {
    assert.equal(normalizeProjectCommitmentStatus("pending"), "DRAFT");
  });

  it("returns UNKNOWN when there is no status", () => {
    assert.equal(normalizeProjectCommitmentStatus(undefined), "UNKNOWN");
    assert.equal(normalizeProjectCommitmentStatus(""), "UNKNOWN");
  });
});

describe("transformContributorCommitment", () => {
  const base: ContributorCommitmentItem = {
    project_id: "project-1",
    task_hash: "task-1",
    source: "merged",
    on_chain_status: "committed",
  };

  it("prefers content.commitment_status", () => {
    const result = transformContributorCommitment({
      ...base,
      on_chain_status: "accepted",
      content: { commitment_status: "REWARDED" },
    });
    assert.equal(result.commitmentStatus, "REWARDED");
  });

  it("falls back to on_chain_status for any source when commitment_status is absent", () => {
    assert.equal(
      transformContributorCommitment({ ...base, content: {} }).commitmentStatus,
      "COMMITTED",
    );
    assert.equal(
      transformContributorCommitment({
        ...base,
        source: "db_only",
        on_chain_status: "pending",
      }).commitmentStatus,
      "DRAFT",
    );
  });

  it("does not carry a pending transaction hash", () => {
    const result = transformContributorCommitment({
      ...base,
      content: {
        commitment_status: "COMMITTED",
        pending_tx_hash: "tx-1",
      } as ContributorCommitmentItem["content"],
    });
    assert.equal("pendingTxHash" in result, false);
  });
});
