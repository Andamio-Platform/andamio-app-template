import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { createQueryClient } from "./query-client";

describe("createQueryClient gcTime", () => {
  it("starts no gc timer on the server", () => {
    assert.equal(typeof window, "undefined");
    const gcTime = createQueryClient().getDefaultOptions().queries?.gcTime;
    assert.equal(gcTime, Infinity);
  });

  it("keeps unused queries for 30 minutes in the browser", () => {
    const g = globalThis as { window?: unknown };
    g.window = {};
    try {
      const gcTime = createQueryClient().getDefaultOptions().queries?.gcTime;
      assert.equal(gcTime, 1000 * 60 * 30);
    } finally {
      delete g.window;
    }
  });
});
