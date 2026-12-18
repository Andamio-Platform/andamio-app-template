import { describe, it } from "node:test";
import assert from "node:assert/strict";

import type { MergedProjectDetail } from "~/types/generated";
import { transformProjectDetail } from "./use-project";

describe("transformProjectDetail commission rate", () => {
  it("carries the project's rate, and leaves it unknown when the API sends none", () => {
    const base: MergedProjectDetail = { project_id: "p1", source: "merged" };
    assert.equal(
      transformProjectDetail({ ...base, content: { commission_rate: 0.05 } })
        .commissionRate,
      0.05,
    );
    assert.equal(transformProjectDetail(base).commissionRate, undefined);
  });
});
