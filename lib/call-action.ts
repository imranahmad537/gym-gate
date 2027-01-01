import { unstable_rethrow } from 'next/navigation';
import type { ActionResult } from '@/lib/action';
import { m } from '@/messages';

/**
 * Calls a server action from a screen. A dropped connection makes the call itself throw, which would replace
 * the page (and everything typed) with the error screen, so it becomes a normal error message instead.
 */
export async function callAction<T extends object>(fn: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await fn();
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: m.common.notConfirmed };
  }
}
