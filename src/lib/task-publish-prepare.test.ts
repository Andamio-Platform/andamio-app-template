import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  approvedIndicesOf,
  batchStatusFailureOf,
  buildPrepareItems,
  buildRevertItems,
  describePrepareFailure,
  describeSubmitFailureAfterPrepare,
  leftApprovedAfterRevertError,
  leftApprovedSentence,
  TaskBatchStatusFailure,
} from "./task-publish-prepare";

function failureFrom(body: unknown): TaskBatchStatusFailure {
  const failure = batchStatusFailureOf(body);
  if (!failure) throw new Error("fixture must be a failing batch");
  return failure;
}

const halfApplied = failureFrom({
  success: false,
  results: [
    { index: 1, success: true },
    { index: 4, success: false, error: "task is on chain" },
    { index: 7, success: true },
  ],
});

const nothingApplied = failureFrom({
  success: false,
  results: [{ index: 2, success: false, error: "task not found" }],
});

describe("batchStatusFailureOf", () => {
  it("returns null when every task succeeded", () => {
    assert.equal(
      batchStatusFailureOf({
        success: true,
        results: [
          { index: 0, success: true },
          { index: 1, success: true },
        ],
      }),
      null,
    );
  });

  it("returns null for a body with no verdict", () => {
    assert.equal(batchStatusFailureOf(null), null);
    assert.equal(batchStatusFailureOf({}), null);
  });

  it("reports the failed tasks and the tasks that were updated (HTTP 200 with per-task failures)", () => {
    assert.ok(halfApplied instanceof TaskBatchStatusFailure);
    assert.deepEqual(halfApplied.succeededIndices, [1, 7]);
    assert.deepEqual(halfApplied.failed, [
      { index: 4, taskHash: undefined, error: "task is on chain" },
    ]);
    assert.equal(
      halfApplied.message,
      "Task 4 could not be updated: task is on chain.",
    );
  });

  it("names every failed task when several fail", () => {
    const failure = failureFrom({
      success: false,
      results: [
        { index: 1, success: false, error: "task is on chain" },
        { task_hash: "hash-2", success: false },
      ],
    });
    assert.equal(
      failure.message,
      "2 tasks could not be updated: task 1 (task is on chain), task hash-2 (unknown error).",
    );
  });

  it("fails when success is false without per-task results", () => {
    const failure = failureFrom({ success: false });
    assert.equal(failure.message, "The task records could not be updated.");
    assert.deepEqual(failure.succeededIndices, []);
  });
});

describe("buildPrepareItems", () => {
  it("sends each task's hash with APPROVED, keyed by its manager index", () => {
    assert.deepEqual(
      buildPrepareItems([
        { taskIndex: 3, taskHash: "aa" },
        { taskIndex: 9, taskHash: "bb" },
      ]),
      [
        { index: 3, set_task_hash: "aa", status: "APPROVED" },
        { index: 9, set_task_hash: "bb", status: "APPROVED" },
      ],
    );
  });
});

describe("buildRevertItems", () => {
  it("moves rows back to DRAFT without touching their hash", () => {
    const items = buildRevertItems([1, 7]);
    assert.deepEqual(items, [
      { index: 1, status: "DRAFT" },
      { index: 7, status: "DRAFT" },
    ]);
    for (const item of items) assert.equal("set_task_hash" in item, false);
  });
});

describe("approvedIndicesOf", () => {
  it("returns the rows a half-applied prepare moved to APPROVED", () => {
    assert.deepEqual(approvedIndicesOf(halfApplied), [1, 7]);
  });

  it("returns nothing when no row was applied", () => {
    assert.deepEqual(approvedIndicesOf(nothingApplied), []);
  });

  it("treats any other error as nothing applied", () => {
    assert.deepEqual(approvedIndicesOf(new Error("network down")), []);
  });
});

describe("leftApprovedAfterRevertError", () => {
  it("counts every row when the revert failed outright", () => {
    assert.equal(leftApprovedAfterRevertError([1, 4, 7], new Error("500")), 3);
  });

  it("counts only the rows a half-applied revert did not move", () => {
    // halfApplied moved 1 and 7, so of [1, 4, 7] only 4 is left APPROVED.
    assert.equal(leftApprovedAfterRevertError([1, 4, 7], halfApplied), 1);
  });
});

describe("copy", () => {
  it("says what a row left APPROVED can and cannot do", () => {
    assert.equal(
      leftApprovedSentence(1),
      "1 task could not be returned to Draft. It can still be published, but it cannot be edited or deleted.",
    );
    assert.match(leftApprovedSentence(3), /^3 tasks could not be returned/);
  });

  it("describes a half-applied prepare, with rows left APPROVED only when there are some", () => {
    const clean = describePrepareFailure(halfApplied, 0);
    assert.match(clean, /Nothing was submitted on-chain\./);
    assert.doesNotMatch(clean, /returned to Draft/);
    assert.match(
      describePrepareFailure(halfApplied, 2),
      /2 tasks could not be returned to Draft/,
    );
  });

  it("describes a prepare that never reached the API", () => {
    assert.match(
      describePrepareFailure(new Error("network down"), 0),
      /nothing was submitted on-chain/,
    );
  });

  it("describes a failed transaction that left rows APPROVED", () => {
    assert.equal(
      describeSubmitFailureAfterPrepare(1),
      `The transaction did not go through. ${leftApprovedSentence(1)}`,
    );
  });
});
