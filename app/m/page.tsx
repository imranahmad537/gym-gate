import { headers } from 'next/headers';
import { ScanLine, Smartphone } from 'lucide-react';
import { createAdminClient, must } from '@/lib/supabase/server';
import { lookupDevice } from '@/lib/device-auth';
import { loadMemberWithPlan } from '@/lib/checkin';
import { buildCheckinResult } from '@/lib/checkin-result';
import { signPhoto } from '@/lib/data';
import { addDays, dateInTz, firstOfMonth, formatMonth, monthKey, startOfDay, todayInTz, weekdayShort } from '@/lib/dates';
import { firstName } from '@/lib/whatsapp';
import { m } from '@/messages';
import type { Gym } from '@/lib/types';
import { PassCard, VisitsCard } from './pass-card';
import { PhoneShell, StatusScreen } from './ui';
import { RequestSwitchButton } from './request-button';

export const dynamic = 'force-dynamic';

/** The member's pass: shows their plan, and the one-time "activated" welcome. */
export default async function PassPage({ searchParams }: { searchParams: Promise<{ activated?: string }> }) {
  const { activated } = await searchParams;
  const device = await lookupDevice();

  if (device.state === 'none' || device.state === 'unknown') {
    return (
      <PhoneShell>
        <StatusScreen icon={<Smartphone className="size-14" aria-hidden />} title={m.phone.unregisteredTitle} body={m.phone.unregisteredBody} />
      </PhoneShell>
    );
  }

  const admin = createAdminClient();
  const { data: gymRow } = await admin.from('gyms').select('*').eq('id', device.device.gym_id).single();
  const gym = gymRow as Gym;

  if (device.state === 'revoked') {
    return (
      <PhoneShell gymName={gym.name}>
        <StatusScreen icon={<Smartphone className="size-14" aria-hidden />} tone="warn" title={m.phone.otherDeviceTitle} body={m.phone.otherDeviceBody}>
          <RequestSwitchButton />
        </StatusScreen>
      </PhoneShell>
    );
  }

  const loaded = await loadMemberWithPlan(admin, gym.id, device.device.member_id);
  if (!loaded || loaded.member.archived_at) {
    return (
      <PhoneShell gymName={gym.name}>
        <StatusScreen icon={<Smartphone className="size-14" aria-hidden />} title={m.phone.archivedTitle} body={m.phone.archivedBody} />
      </PhoneShell>
    );
  }
  const { member, plan } = loaded;
  const today = todayInTz(gym.timezone);
  const monthStart = firstOfMonth(monthKey(today));
  const weekStart = addDays(today, -6);
  const since = weekStart < monthStart ? weekStart : monthStart;
  const [checkins, photoUrl] = await Promise.all([
    admin.from('checkins').select('checked_at').eq('member_id', member.id).gte('checked_at', startOfDay(since, gym.timezone).toISOString()),
    signPhoto(member.photo_path, 15 * 60),
  ]);
  const visitDates = ((must(checkins).data ?? []) as { checked_at: string }[]).map((c) => dateInTz(c.checked_at, gym.timezone));
  const came = new Set(visitDates);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    return { date, label: weekdayShort(date), came: came.has(date), today: date === today };
  });
  const pass = buildCheckinResult({
    checkinId: 'pass',
    member: {
      id: member.id,
      no: member.member_no,
      name: member.name,
      photoUrl,
      validTill: member.valid_till,
      planName: plan?.name ?? null,
      planPrice: plan?.price ?? null,
      planDays: plan?.duration_days ?? null,
    },
    visitsThisMonth: visitDates.filter((d) => d >= monthStart).length,
    method: 'phone',
    at: new Date().toISOString(),
    today,
  });
  const ua = (await headers()).get('user-agent') ?? '';
  const ios = /iPhone|iPad/i.test(ua);

  return (
    <PhoneShell gymName={gym.name} bare>
      <h1 className="px-5 pt-6 pb-4 text-[30px] leading-tight font-bold tracking-[-0.035em]">{m.phone.hello(firstName(member.name))}</h1>
      {activated === '1' && (
        <div className="bg-ok-soft text-ok mx-4 mb-4 flex flex-col gap-2 rounded-[22px] p-[18px]">
          <div className="text-xl font-extrabold">{m.phone.activatedTitle}</div>
          <div className="text-[15px] font-semibold">{m.phone.activatedBody}</div>
          <div className="bg-surface text-ink mt-1 rounded-xl p-3 text-sm leading-relaxed">
            <span className="font-extrabold">{m.phone.homeTipTitle}. </span>
            {ios ? m.phone.iosTip : m.phone.homeTipBody}
          </div>
        </div>
      )}
      <div className="page-enter flex flex-col gap-3 px-4 pb-8">
        <PassCard pass={pass} gymName={gym.name} />
        <div className="bg-surface flex items-center gap-3.5 rounded-[28px] p-4">
          <span className="bg-accent flex size-12 shrink-0 items-center justify-center rounded-full text-[#111114]">
            <ScanLine className="size-6" aria-hidden />
          </span>
          <div>
            <div className="text-base font-bold">{m.phone.howToTitle}</div>
            <div className="text-muted text-sm leading-snug">{m.phone.howTo}</div>
          </div>
        </div>
        <VisitsCard month={formatMonth(monthKey(today)).split(' ')[0]} visits={pass.visitsThisMonth} days={week} />
      </div>
    </PhoneShell>
  );
}
