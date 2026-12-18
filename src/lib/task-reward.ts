/**
 * What a contributor's task pays, from the project's task list.
 *
 * The list drops a task once its work is accepted, so a miss is routine and
 * means "not known here", never zero. So is an amount of 0, which is what the
 * list's transform gives a task the API sent no amount for. Callers leave the
 * amount out.
 */

import { formatLovelace } from "~/lib/cardano-utils";

interface RewardedTask {
  taskHash?: string | null;
  lovelaceAmount?: string | null;
}

/** The task's reward in lovelace, or `null` when the list does not have it. */
export function findTaskReward(
  tasks: readonly RewardedTask[],
  taskHash: string,
): string | null {
  const task = tasks.find((t) => t.taskHash === taskHash);
  return Number(task?.lovelaceAmount) > 0 ? task!.lovelaceAmount! : null;
}

/** The task's reward for display: "5 ADA", or a dash when it is not known. */
export function formatTaskReward(task: RewardedTask): string {
  const reward = Number(task.lovelaceAmount);
  return reward > 0 ? formatLovelace(String(reward)) : "—";
}

/** Sum of the tasks' rewards, or `null` when any of them is not known. */
export function sumTaskRewards(
  tasks: readonly RewardedTask[],
  taskHashes: readonly string[],
): string | null {
  let total = 0;
  for (const hash of taskHashes) {
    const reward = findTaskReward(tasks, hash);
    if (reward === null) return null;
    total += Number(reward);
  }
  return String(total);
}
