import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { HeroCard } from '@/components/hero';
import { formatRs } from '@/lib/money';
import { m } from '@/messages';

type Day = { day: string; label: string; value: number };

/** Top of the dashboard on phones: today's check-ins with the week behind them, then money in and money owed. */
export function MobileOverview({
  todayCount,
  lastAt,
  week,
  active,
  total,
  monthShort,
  collected,
  payments,
  owing,
  owingAmount,
}: {
  todayCount: number;
  lastAt: string | null;
  week: Day[];
  active: number;
  total: number;
  monthShort: string;
  collected: number;
  payments: number;
  owing: number;
  owingAmount: number;
}) {
  const max = Math.max(1, ...week.map((d) => d.value));
  return (
    <section aria-label={m.dashboard.glance} className="flex flex-col gap-3 pt-2 md:hidden">
      <HeroCard className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[15px] font-semibold text-white/80">{m.dashboard.todayCheckins}</div>
            <div className="mt-1 text-[72px] leading-none proportional-nums font-bold tracking-[-0.05em]">{todayCount}</div>
            <div className="mt-1.5 text-sm font-medium text-white/75">{lastAt ? m.dashboard.lastAt(lastAt) : m.dashboard.noneYet}</div>
          </div>
          <Link href="/members" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-3.5 text-sm font-bold">
            <span aria-hidden className="size-2 rounded-full bg-[#86e0ac]" />
            {m.dashboard.activeOf(active, total)}
          </Link>
        </div>
        <div
          role="img"
          aria-label={`${m.dashboard.last7}: ${week.map((d) => `${d.label} ${d.value}`).join(', ')}`}
          className="mt-5 grid grid-cols-7 items-end gap-2"
        >
          {week.map((d, i) => {
            const now = i === week.length - 1;
            return (
              <div key={d.day} className="flex flex-col items-center gap-1.5">
                <span className={`text-xs font-bold ${now ? 'text-white' : 'text-white/75'}`}>{d.value}</span>
                <span
                  className={`animate-grow-y w-full rounded-full ${now ? 'bg-linear-to-t from-[#b9aef8] to-[#fbe08a]' : 'bg-white/20'}`}
                  style={{ height: `${Math.max(10, Math.round((d.value / max) * 84))}px`, animationDelay: `${150 + i * 45}ms` }}
                />
                <span className={`text-xs ${now ? 'font-bold text-white' : 'font-medium text-white/75'}`}>{d.label}</span>
              </div>
            );
          })}
        </div>
      </HeroCard>

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/reports"
          className="pressable flex min-w-0 flex-col justify-between gap-5 rounded-[28px] bg-linear-to-br from-[#b9aef8] to-[#fbe08a] p-4 text-[#111114]"
        >
          <span className="flex items-start justify-between gap-2 text-sm font-bold">
            {m.dashboard.collected(monthShort)}
            <ArrowUpRight className="size-5 shrink-0" aria-hidden />
          </span>
          <span>
            <span className={`block font-bold tracking-[-0.03em] proportional-nums ${collected >= 1_000_000 ? 'text-[21px]' : 'text-[26px]'} leading-tight`}>
              {formatRs(collected)}
            </span>
            <span className="text-[13px] font-semibold">{m.dashboard.payments(payments)}</span>
          </span>
        </Link>
        <Link href="/members?filter=overdue" className="pressable bg-surface flex min-w-0 flex-col justify-between gap-5 rounded-[28px] p-4">
          <span className="flex items-start justify-between gap-2 text-sm font-bold">
            {m.dashboard.overdue}
            <ArrowUpRight className="text-muted size-5 shrink-0" aria-hidden />
          </span>
          <span>
            <span className={`block text-[34px] leading-none proportional-nums font-bold tracking-[-0.04em] ${owing > 0 ? 'text-bad' : total > 0 ? 'text-ok' : ''}`}>{owing}</span>
            <span className="text-muted mt-1 block text-[13px] font-semibold">
              {owing > 0 ? m.dashboard.pending(formatRs(owingAmount)) : total > 0 ? m.dashboard.allPaid : m.members.emptyTitle}
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}
