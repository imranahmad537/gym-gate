// A database outage must surface as an error, never as "not found", "not paired" or "signed out".
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => ({ value: 'secret' }), getAll: () => [] }), headers: async () => new Headers() }));
vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'a'.repeat(40));
vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 's'.repeat(40));
vi.stubEnv('APP_SECRET', '');

const { createAdminClient } = await import('@/lib/supabase/server');
const { getKioskSession } = await import('@/lib/kiosk-auth');
const { lookupDevice } = await import('@/lib/device-auth');
const { loadMemberWithPlan } = await import('@/lib/checkin');
const { signTicket, verifyTicket } = await import('@/lib/ticket');
const { toError } = await import('@/lib/action');
const { POST: exitKiosk } = await import('@/app/api/kiosk/exit/route');
const { redirect } = await import('next/navigation');

const reply = (status: number, body: unknown) =>
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

describe('database outage', () => {
  beforeEach(() => reply(500, { message: 'database is down', code: 'XX000' }));

  it('is not an unpaired kiosk', async () => {
    await expect(getKioskSession()).rejects.toMatchObject({ message: 'database is down' });
  });
  it('does not unlock the kiosk without a PIN', async () => {
    await expect(exitKiosk(new Request('http://x', { method: 'POST', body: '{}' }) as never)).rejects.toMatchObject({ message: 'database is down' });
  });
  it('is not an unknown phone', async () => {
    await expect(lookupDevice()).rejects.toMatchObject({ message: 'database is down' });
  });
  it('is not a removed member, which would drop queued check-ins', async () => {
    await expect(loadMemberWithPlan(createAdminClient(), 'g', 'm')).rejects.toMatchObject({ message: 'database is down' });
  });
});

it('still reports rows that really do not exist', async () => {
  reply(200, []);
  expect(await getKioskSession()).toBeNull();
  expect((await lookupDevice()).state).toBe('unknown');
});

it('works without APP_SECRET', () => {
  const t = signTicket({ d: 'device' }, 60);
  expect(verifyTicket<{ d: string }>(t)?.d).toBe('device');
});

it('lets redirects through instead of showing an error', () => {
  let thrown: unknown;
  try {
    redirect('/login');
  } catch (err) {
    thrown = err;
  }
  expect(() => toError(thrown)).toThrow();
});
