import { HeroCard } from '@/components/hero';
import { LogoMark } from '@/components/logo';
import { m } from '@/messages';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="page-enter mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
      <HeroCard className="mb-3 flex items-center gap-3.5 p-5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white/10">
          <LogoMark className="size-8" />
        </span>
        <span className="min-w-0">
          <span className="block text-2xl font-bold tracking-[-0.02em]">{m.app.name}</span>
          <span className="from-accent to-accent-2 mt-0.5 inline-block rounded-full bg-linear-to-r px-2.5 py-0.5 text-xs font-semibold text-[#111114]">
            {m.app.tagline}
          </span>
        </span>
      </HeroCard>
      <div className="bg-surface rounded-[32px] p-6 shadow-[0_1px_2px_rgba(17,17,20,0.04),0_12px_32px_-12px_rgba(17,17,20,0.08)] sm:p-7">{children}</div>
    </main>
  );
}
