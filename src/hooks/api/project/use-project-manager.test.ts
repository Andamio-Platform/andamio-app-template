import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  buildTaskBatchStatusBody,
  describeTaskBatchStatusFailures,
} from "./use-project-manager";

describe("buildTaskBatchStatusBody", () => {
  it("sends APPROVED with the task's on-chain hash for each task", () => {
    const body = buildTaskBatchStatusBody({
      projectId: "project-1",
      contributorStateId: "state-1",
      tasks: [
        { index: 0, set_task_hash: "hash-0", status: "APPROVED" },
        { index: 3, set_task_hash: "hash-3", status: "APPROVED" },
      ],
    });
    assert.deepEqual(body, {
      contributor_state_id: "state-1",
      tasks: [
        { index: 0, set_task_hash: "hash-0", status: "APPROVED" },
        { index: 3, set_task_hash: "hash-3", status: "APPROVED" },
      ],
    });
  });

  it("identifies a task by task_hash and omits unset fields", () => {
    const body = buildTaskBatchStatusBody({
      projectId: "project-1",
      contributorStateId: "state-1",
      tasks: [{ task_hash: "hash-0", status: "DRAFT" }],
    });
    assert.deepEqual(body.tasks, [{ task_hash: "hash-0", status: "DRAFT" }]);
  });

  it("keeps index 0", () => {
    const body = buildTaskBatchStatusBody({
      projectId: "project-1",
      contributorStateId: "state-1",
      tasks: [{ index: 0, status: "DRAFT" }],
    });
    assert.deepEqual(body.tasks, [{ index: 0, status: "DRAFT" }]);
  });
});

describe("describeTaskBatchStatusFailures", () => {
  it("returns null when every task succeeded", () => {
    assert.equal(
      describeTaskBatchStatusFailures({
        success: true,
        results: [
          { index: 0, success: true },
          { index: 1, success: true },
        ],
      }),
      null,
    );
  });

  it("names each failed task and its error (HTTP 200 with per-task failures)", () => {
    assert.equal(
      describeTaskBatchStatusFailures({
        success: false,
        results: [
          { index: 0, success: true },
          { index: 1, success: false, error: "task is on chain" },
          { task_hash: "hash-2", success: false },
        ],
      }),
      "task 1: task is on chain; task hash-2",
    );
  });

  it("reports a failure when success is false without per-task results", () => {
    assert.equal(
      describeTaskBatchStatusFailures({ success: false }),
      "One or more tasks failed to update",
    );
  });
});
