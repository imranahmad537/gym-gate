import { Check } from 'lucide-react';
import { HeroCard } from '@/components/hero';
import { LogoMark } from '@/components/logo';
import { Avatar } from '@/components/ui/avatar';
import { formatDate } from '@/lib/dates';
import { formatRs } from '@/lib/money';
import type { CheckinResult } from '@/lib/types';
import { m } from '@/messages';

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;
// The card is always black, so these do not follow the theme.
const TONE = {
  active: { ring: '#b9aef8', pill: 'bg-[#163a28] text-[#86e0ac]' },
  due: { ring: '#fbe08a', pill: 'bg-[#3a2b0e] text-[#f5c163]' },
  overdue: { ring: '#ff9e9e', pill: 'bg-[#401818] text-[#ff9e9e]' },
  none: { ring: '#ff9e9e', pill: 'bg-[#401818] text-[#ff9e9e]' },
} as const;

/** The member's pass, styled as a membership card. */
export function PassCard({ pass, gymName }: { pass: CheckinResult; gymName: string }) {
  const tone = TONE[pass.status];
  const valid = pass.status === 'active' || pass.status === 'due';
  const share = valid && pass.planDays ? Math.min(1, Math.max(pass.daysLeft ?? 0, 0.5) / pass.planDays) : valid ? 1 : 0;
  const days = valid ? (pass.daysLeft ?? 0) : pass.overdueDays;
  const status = {
    active: m.status.active,
    due: pass.daysLeft === 0 ? m.phone.lastDay : m.phone.dueSoon,
    overdue: m.phone.overdue,
    none: m.status.none,
  }[pass.status];

  return (
    <HeroCard className="p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-[15px] font-bold">
          <LogoMark className="size-6 shrink-0" />
          <span className="truncate">{gymName}</span>
        </span>
        <span className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-bold ${tone.pill}`}>{status}</span>
      </div>

      <div className="relative mx-auto mt-6 size-[196px]">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
          <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="9" />
          {share > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke={tone.ring}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${share * LENGTH} ${LENGTH}`}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[60px] leading-none proportional-nums font-bold tracking-[-0.05em]">{days ?? '—'}</span>
          <span className="mt-1 text-sm font-semibold text-white/75">
            {valid ? m.phone.daysLeftUnit(days ?? 0) : days ? m.phone.daysOverUnit(days) : m.kiosk.noPlan}
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <Avatar name={pass.name} seed={pass.memberNo} photoUrl={pass.photoUrl} className="size-14! ring-2 ring-white/25" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-xl leading-tight font-bold tracking-[-0.02em]">{pass.name}</div>
          <div className="text-sm font-medium text-white/75">{m.phone.memberNo(pass.memberNo)}</div>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
        <div className="min-w-0">
          <dt className="text-[13px] font-medium text-white/75">{m.payment.plan}</dt>
          <dd className="truncate text-base font-bold">{pass.planName ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-[13px] font-medium text-white/75">
            {valid ? m.phone.validTillLabel : pass.amountDue != null ? m.phone.toPay : m.phone.endedLabel}
          </dt>
          <dd className="text-base font-bold">{!valid && pass.amountDue != null ? formatRs(pass.amountDue) : formatDate(pass.validTill)}</dd>
        </div>
      </dl>
    </HeroCard>
  );
}

/** Visits this month, with a tick for each of the last seven days the member came. */
export function VisitsCard({ month, visits, days }: { month: string; visits: number; days: { date: string; label: string; came: boolean; today: boolean }[] }) {
  return (
    <section className="bg-surface rounded-[28px] p-5">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-base font-bold">{m.phone.visits(month)}</h2>
        <span className="text-[40px] leading-none proportional-nums font-bold tracking-[-0.04em]">{visits}</span>
      </div>
      <ul className="mt-4 grid grid-cols-7 gap-1.5">
        {days.map((d) => (
          <li key={d.date} className="flex flex-col items-center gap-1.5">
            <span
              className={`flex aspect-square w-full max-w-11 items-center justify-center rounded-full ${d.came ? 'bg-accent text-[#111114]' : 'bg-bar'} ${d.today ? 'ring-ink ring-offset-surface ring-2 ring-offset-2' : ''}`}
            >
              {d.came && <Check className="size-5" strokeWidth={3} aria-hidden />}
              <span className="sr-only">{d.came ? m.phone.came : m.phone.didNotCome}</span>
            </span>
            <span className={`text-xs ${d.today ? 'text-ink font-bold' : 'text-muted font-medium'}`}>{d.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
