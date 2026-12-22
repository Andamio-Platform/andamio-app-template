import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";

import { selectTaskCommitments, submitTaskEvidence } from "./task-commitment";

const c = (taskHash: string, commitmentStatus?: string) => ({ taskHash, commitmentStatus });

describe("selectTaskCommitments", () => {
  const cases: Array<{
    name: string;
    detail: ReturnType<typeof c> | null;
    list: ReturnType<typeof c>[];
    expected: [string | null, string | null, string | null];
  }> = [
    { name: "nothing anywhere", detail: null, list: [], expected: [null, null, null] },
    { name: "detail commitment is verified", detail: c("t1", "COMMITTED"), list: [c("t1", "COMMITTED")], expected: ["COMMITTED", null, null] },
    { name: "detail missing: list fallback", detail: null, list: [c("t2", "ACCEPTED"), c("t1", "REFUSED")], expected: [null, "REFUSED", null] },
    { name: "detail DRAFT: draft, no verified", detail: c("t1", "DRAFT"), list: [c("t1", "DRAFT")], expected: [null, null, "DRAFT"] },
    { name: "DRAFT only in list", detail: null, list: [c("t1", "DRAFT")], expected: [null, null, "DRAFT"] },
    { name: "list DRAFT for another task is ignored", detail: null, list: [c("t2", "DRAFT")], expected: [null, null, null] },
  ];
  for (const { name, detail, list, expected } of cases) {
    it(name, () => {
      const s = selectTaskCommitments(detail, list, "t1");
      assert.deepEqual(
        [s.verifiedCommitment?.commitmentStatus ?? null, s.listFallback?.commitmentStatus ?? null, s.draftCommitment?.commitmentStatus ?? null],
        expected,
      );
    });
  }
});

describe("submitTaskEvidence", () => {
  const input = { taskHash: "t1", evidence: { type: "doc" } };

  it("posts the task hash and evidence", async () => {
    const fetchFn = mock.fn(async () => new Response(null, { status: 200 }));
    await submitTaskEvidence(fetchFn, input);
    assert.equal(fetchFn.mock.callCount(), 1);
    const [url, init] = fetchFn.mock.calls[0]!.arguments as unknown as [string, RequestInit];
    assert.match(url, /\/project\/contributor\/commitment\/submit$/);
    assert.deepEqual(JSON.parse(init.body as string), { task_hash: "t1", evidence: { type: "doc" } });
  });

  it("throws with the status when the save fails", async () => {
    const errorLog = mock.method(console, "error", () => undefined);
    const fetchFn = async () => new Response("nope", { status: 409, statusText: "Conflict" });
    await assert.rejects(submitTaskEvidence(fetchFn, input), (err: Error & { status?: number }) => {
      assert.equal(err.status, 409);
      assert.match(err.message, /409 Conflict/);
      return true;
    });
    errorLog.mock.restore();
  });
});
