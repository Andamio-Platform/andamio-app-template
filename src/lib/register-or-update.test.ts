import { describe, it, mock, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";

import { registerOrUpdate } from "./register-or-update";

function httpError(status: number): Error & { status: number } {
  return Object.assign(new Error(`HTTP ${status}`), { status });
}

describe("registerOrUpdate", () => {
  let errorLog: ReturnType<typeof mock.method>;
  beforeEach(() => {
    errorLog = mock.method(console, "error", () => undefined);
  });
  afterEach(() => errorLog.mock.restore());

  it("registers without updating", async () => {
    const update = mock.fn(async () => undefined);
    assert.equal(await registerOrUpdate(async () => undefined, update, "[T]"), true);
    assert.equal(update.mock.callCount(), 0);
  });

  it("updates when register returns 409", async () => {
    const update = mock.fn(async () => undefined);
    const ok = await registerOrUpdate(async () => { throw httpError(409); }, update, "[T]");
    assert.equal(ok, true);
    assert.equal(update.mock.callCount(), 1);
  });

  it("is false when the update after a 409 fails", async () => {
    const ok = await registerOrUpdate(
      async () => { throw httpError(409); },
      async () => { throw httpError(500); },
      "[T]",
    );
    assert.equal(ok, false);
  });

  it("is false without updating when register fails otherwise", async () => {
    const update = mock.fn(async () => undefined);
    const ok = await registerOrUpdate(async () => { throw httpError(500); }, update, "[T]");
    assert.equal(ok, false);
    assert.equal(update.mock.callCount(), 0);
  });
});
