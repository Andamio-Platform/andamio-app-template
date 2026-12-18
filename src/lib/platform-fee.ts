/**
 * The platform fee on project task rewards.
 *
 * Charged on each reward when it is claimed: the project's commission rate
 * times the reward, with a 1 ADA minimum. The rate is the project's own
 * (`content.commission_rate`) and is absent for a chain-only project, so every
 * function here has an answer for an unknown rate that is not a number.
 */

const MIN_PLATFORM_FEE_LOVELACE = 1_000_000;

/** A rate as a person reads it: 0.05 → "5%", 0.025 → "2.5%". */
function formatRate(rate: number): string {
  return `${Number((rate * 100).toFixed(2))}%`;
}

/**
 * Total fee on a list of claimed rewards, in lovelace. Takes each reward, not
 * their sum, because the minimum applies to each one. A reward that is not
 * positive is one the caller could not find, and adds nothing. `null` when
 * there are rewards and the rate is unknown.
 */
export function computePlatformFee(
  rewards: readonly number[],
  rate: number | undefined,
): number | null {
  const known = rewards.filter((reward) => reward > 0);
  if (known.length === 0) return 0;
  if (rate === undefined) return null;
  return known.reduce(
    (sum, reward) =>
      sum + Math.max(MIN_PLATFORM_FEE_LOVELACE, Math.round(reward * rate)),
    0,
  );
}

/** "5% of each reward, at least 1 ADA", or `null` when the rate is unknown. */
export function describePlatformFee(rate: number | undefined): string | null {
  return rate === undefined
    ? null
    : `${formatRate(rate)} of each reward, at least 1 ADA`;
}

/** The fee as it reads after "minus", for the person whose reward it comes from. */
export function platformFeeDeduction(rate: number | undefined): string {
  return rate === undefined
    ? "a platform fee of at least 1 ADA"
    : `a platform fee of ${formatRate(rate)}, or 1 ADA if that's more`;
}
