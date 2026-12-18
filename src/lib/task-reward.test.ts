import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  findTaskReward,
  formatTaskReward,
  sumTaskRewards,
} from "./task-reward";

const OPEN_TASKS = [
  { taskHash: "open-1", lovelaceAmount: "2000000" },
  { taskHash: "open-2", lovelaceAmount: "5000000" },
  { taskHash: "no-amount", lovelaceAmount: "0" },
];

describe("findTaskReward", () => {
  it("returns the reward of a task in the list", () => {
    assert.equal(findTaskReward(OPEN_TASKS, "open-1"), "2000000");
  });

  it("is unknown, not 0, for an accepted task that has left the list", () => {
    assert.equal(findTaskReward(OPEN_TASKS, "accepted"), null);
    assert.equal(findTaskReward(OPEN_TASKS, "no-amount"), null);
  });
});

describe("formatTaskReward", () => {
  it("shows a known reward, and a dash for one the API sent no amount for", () => {
    assert.equal(formatTaskReward({ lovelaceAmount: "2000000" }), "2 ADA");
    assert.equal(formatTaskReward({ lovelaceAmount: "0" }), "—");
    assert.equal(formatTaskReward({}), "—");
  });
});

describe("sumTaskRewards", () => {
  it("adds up known rewards, and is 0 when nothing was paid", () => {
    assert.equal(sumTaskRewards(OPEN_TASKS, ["open-1", "open-2"]), "7000000");
    assert.equal(sumTaskRewards(OPEN_TASKS, []), "0");
  });

  it("is unknown when any paid task has left the list", () => {
    assert.equal(sumTaskRewards(OPEN_TASKS, ["open-1", "accepted"]), null);
  });
});
