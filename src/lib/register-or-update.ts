/**
 * Create an owner's course or project record after its on-chain create:
 * register it, or update it when register returns 409 (the record already
 * exists). Resolves true when either succeeds; failures are logged, not
 * thrown, so the caller can tell the user registration is still pending.
 */
export async function registerOrUpdate(
  register: () => Promise<unknown>,
  update: () => Promise<unknown>,
  logPrefix: string,
): Promise<boolean> {
  try {
    await register();
    return true;
  } catch (err) {
    if ((err as { status?: number } | null)?.status !== 409) {
      console.error(`${logPrefix} Registration failed:`, err);
      return false;
    }
  }
  try {
    await update();
    return true;
  } catch (err) {
    console.error(`${logPrefix} Update failed:`, err);
    return false;
  }
}
