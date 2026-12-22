/**
 * Pure helpers for a contributor's commitment to one task: which commitment
 * the task page acts on, and the evidence save that precedes a commit TX.
 */
import type { JSONContent } from "@tiptap/core";

import { GATEWAY_API_BASE } from "~/lib/api-utils";

interface CommitmentLike {
  taskHash: string;
  commitmentStatus?: string;
}

export interface TaskCommitmentSelection<T extends CommitmentLike> {
  /** The detail endpoint's commitment, unless it is a DRAFT. */
  verifiedCommitment: T | null;
  /** A non-DRAFT commitment for the task from the list, used when the detail endpoint returns nothing usable. */
  listFallback: T | null;
  /** Saved evidence with nothing on chain: pre-fills the commit editor. */
  draftCommitment: T | null;
}

/**
 * Split what the commitment endpoints return for a task.
 *
 * The list is the fallback when the detail endpoint misses a commitment (it
 * 404s for chain-only and REFUSED commitments); showing the commit flow then
 * would build a TX that fails because the UTxO is already consumed.
 *
 * A DRAFT is evidence saved before a commit TX that never landed, not a
 * commitment: it is returned on its own so the commit flow stays available.
 */
export function selectTaskCommitments<T extends CommitmentLike>(
  commitment: T | null | undefined,
  allCommitments: readonly T[],
  taskHash: string,
): TaskCommitmentSelection<T> {
  const verifiedCommitment =
    commitment && commitment.commitmentStatus !== "DRAFT" ? commitment : null;
  const listFallback = verifiedCommitment
    ? null
    : (allCommitments.find(
        (c) => c.taskHash === taskHash && c.commitmentStatus !== "DRAFT",
      ) ?? null);
  const draftCommitment =
    (commitment?.commitmentStatus === "DRAFT" ? commitment : null) ??
    allCommitments.find(
      (c) => c.taskHash === taskHash && c.commitmentStatus === "DRAFT",
    ) ??
    null;
  return { verifiedCommitment, listFallback, draftCommitment };
}

export interface SubmitTaskEvidenceInput {
  taskHash: string;
  evidence: JSONContent;
}

type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

/**
 * Save task evidence before the TX that commits its hash. This is the only
 * path that stores the evidence, so a failed save throws (with the HTTP
 * status on `error.status`) and the caller must not build the TX.
 */
export async function submitTaskEvidence(
  fetchFn: FetchFn,
  input: SubmitTaskEvidenceInput,
): Promise<void> {
  const response = await fetchFn(
    `${GATEWAY_API_BASE}/project/contributor/commitment/submit`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        task_hash: input.taskHash,
        evidence: input.evidence,
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    console.error("[submitTaskEvidence] Failed to save evidence:", errorText);
    const error = new Error(
      `Failed to save task evidence: ${response.status} ${response.statusText}`,
    ) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
}
