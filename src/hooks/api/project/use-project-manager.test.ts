import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { buildTaskBatchStatusBody } from "./use-project-manager";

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
