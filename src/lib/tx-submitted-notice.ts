/**
 * What the app says once a transaction is sent and before it confirms. A sent
 * transaction can still fail, so none of these claims success: the success
 * message is the confirmed toast's.
 */
export const TX_SUBMITTED_NOTICE = {
  title: "Transaction submitted",
  /** The app is watching the transaction and will report the outcome. */
  waiting: "Waiting for confirmation. This usually takes 20–60 seconds.",
  /** The app does not watch the transaction, so it never learns the outcome. */
  untracked: "Check its status in the explorer.",
} as const;
