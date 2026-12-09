/**
 * The task-record writes around a task publish, and what a manager is told
 * when the publish fails around them.
 *
 * Publishing links each draft to the task it puts on chain through
 * `POST /project/manager/tasks/batch-status`: the task's hash
 * (`set_task_hash`) with status `APPROVED`. Whether a task is on chain is
 * read from the chain, so the app never writes it. The write runs before the
 * transaction is built, so two failures can leave rows `APPROVED` with no
 * transaction behind them:
 *
 * 1. The batch half-applies. The API saves the rows it can and reports the
 *    rest; the rows it saved are now `APPROVED`.
 * 2. The transaction does not go through after the batch fully applied (the
 *    build fails, the wallet rejects it, or submission fails).
 *
 * Both are undone by moving those rows back to `DRAFT` through the same route
 * (the hash stays on the row). Only `DRAFT` rows can be edited or deleted, so
 * a row the move back fails for can be published again but nothing else; the
 * copy says so.
 *
 * Pure module (no React/env) so the payloads and the copy are unit-testable.
 */

// =============================================================================
// Batch-status verdict
// =============================================================================

/** A task the batch-status route reported it did not update. */
interface BatchStatusTaskFailure {
  index: number | undefined;
  taskHash: string | undefined;
  error: string;
}

interface RawResult {
  index?: unknown;
  task_hash?: unknown;
  success?: unknown;
  error?: unknown;
}

/**
 * Thrown when a batch-status response reports a task it could not update.
 * The route answers HTTP 200 in that case and still writes the other tasks:
 * `succeededIndices` are the tasks that DID change, which a caller may need
 * to move back.
 */
export class TaskBatchStatusFailure extends Error {
  readonly failed: BatchStatusTaskFailure[];
  readonly succeededIndices: number[];

  constructor(
    message: string,
    failed: BatchStatusTaskFailure[],
    succeededIndices: number[],
  ) {
    super(message);
    this.name = "TaskBatchStatusFailure";
    this.failed = failed;
    this.succeededIndices = succeededIndices;
  }
}

function describeTask(f: BatchStatusTaskFailure): string {
  return `task ${f.index ?? f.taskHash ?? "?"} (${f.error})`;
}

/**
 * Read a batch-status response body. Returns null when every task was
 * updated, or the failure to throw when any was not.
 */
export function batchStatusFailureOf(
  body: unknown,
): TaskBatchStatusFailure | null {
  if (typeof body !== "object" || body === null) return null;

  const { success, results } = body as {
    success?: unknown;
    results?: unknown;
  };
  const rows: RawResult[] = Array.isArray(results)
    ? (results as RawResult[])
    : [];

  const failed: BatchStatusTaskFailure[] = [];
  const succeededIndices: number[] = [];
  for (const row of rows) {
    const index = typeof row.index === "number" ? row.index : undefined;
    if (row.success === true) {
      if (index !== undefined) succeededIndices.push(index);
      continue;
    }
    failed.push({
      index,
      taskHash: typeof row.task_hash === "string" ? row.task_hash : undefined,
      error:
        typeof row.error === "string" && row.error
          ? row.error
          : "unknown error",
    });
  }

  if (success !== false && failed.length === 0) return null;

  let message: string;
  if (failed.length === 0) {
    message = "The task records could not be updated.";
  } else if (failed.length === 1 && failed[0]) {
    const f = failed[0];
    message = `Task ${f.index ?? f.taskHash ?? "?"} could not be updated: ${f.error}.`;
  } else {
    message = `${failed.length} tasks could not be updated: ${failed.map(describeTask).join(", ")}.`;
  }

  return new TaskBatchStatusFailure(message, failed, succeededIndices);
}

// =============================================================================
// Publish writes
// =============================================================================

/** A draft being published: its manager index and its computed task hash. */
interface PublishPrepareTask {
  taskIndex: number;
  taskHash: string;
}

/** The batch-status items that link each draft to its on-chain task. */
export function buildPrepareItems(tasks: readonly PublishPrepareTask[]): {
  index: number;
  set_task_hash: string;
  status: "APPROVED";
}[] {
  return tasks.map((t) => ({
    index: t.taskIndex,
    set_task_hash: t.taskHash,
    status: "APPROVED" as const,
  }));
}

/**
 * The batch-status items that return rows to `DRAFT` after a publish that did
 * not go through. No `set_task_hash`: the move back keeps the hash.
 */
export function buildRevertItems(
  indices: readonly number[],
): { index: number; status: "DRAFT" }[] {
  return indices.map((index) => ({ index, status: "DRAFT" as const }));
}

/**
 * The rows a failed prepare DID move to `APPROVED`. A non-batch error (network,
 * HTTP error) is treated as nothing applied: moving an untouched `DRAFT` row
 * to `DRAFT` is refused by the API, so reverting it would only fail.
 */
export function approvedIndicesOf(error: unknown): number[] {
  return error instanceof TaskBatchStatusFailure
    ? [...error.succeededIndices]
    : [];
}

/**
 * How many of `indices` a failed revert left `APPROVED`. A half-applied
 * revert reports the rows it moved; any other error moved none.
 */
export function leftApprovedAfterRevertError(
  indices: readonly number[],
  error: unknown,
): number {
  if (!(error instanceof TaskBatchStatusFailure)) return indices.length;
  const reverted = new Set(error.succeededIndices);
  return indices.filter((i) => !reverted.has(i)).length;
}

// =============================================================================
// Copy
// =============================================================================

/**
 * The sentence that explains rows left `APPROVED` with nothing on chain: the
 * consequence and the way out.
 */
export function leftApprovedSentence(count: number): string {
  if (count === 1) {
    return "1 task could not be returned to Draft. It can still be published, but it cannot be edited or deleted.";
  }
  return `${count} tasks could not be returned to Draft. They can still be published, but they cannot be edited or deleted.`;
}

/**
 * Describe a failed prepare. `leftApproved` is how many rows it moved that
 * could not be moved back.
 */
export function describePrepareFailure(
  error: unknown,
  leftApproved: number,
): string {
  if (error instanceof TaskBatchStatusFailure) {
    const parts = [
      error.message,
      "Nothing was submitted on-chain.",
      "Refresh the task list before you try again.",
    ];
    if (leftApproved > 0) parts.push(leftApprovedSentence(leftApproved));
    return parts.join(" ");
  }
  return "The task records could not be updated before submitting, so nothing was submitted on-chain. Please try again.";
}

/**
 * Describe a transaction that did not go through after every row was marked
 * `APPROVED` and `leftApproved` of them could not be moved back. Shown
 * alongside the transaction's own error, which says why it failed.
 */
export function describeSubmitFailureAfterPrepare(
  leftApproved: number,
): string {
  return `The transaction did not go through. ${leftApprovedSentence(leftApproved)}`;
}
