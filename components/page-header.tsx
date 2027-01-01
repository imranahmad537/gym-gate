import type { ReactNode } from 'react';
import { BackLink } from './back-link';

export function PageHeader({
  title,
  subtitle,
  back,
  action,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  /** mobileOnly: for the main tabs, which have the side menu on larger screens. */
  back?: { href: string; label: string; mobileOnly?: boolean };
  action?: ReactNode;
}) {
  return (
    <header className="pt-4 pb-4 md:pt-6">
      <div className="flex items-center gap-3">
        {back && <BackLink href={back.href} label={back.label} className={back.mobileOnly ? 'md:hidden' : ''} />}
        <div className="min-w-0 flex-1">
          <h1 className="text-[30px] leading-tight font-bold tracking-[-0.035em]">{title}</h1>
          {subtitle && <div className="text-muted text-sm font-semibold">{subtitle}</div>}
        </div>
        {action}
      </div>
    </header>
  );
}

export function Page({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return <main className={`page-enter mx-auto w-full px-4 md:px-7 ${narrow ? 'max-w-2xl' : 'max-w-6xl'}`}>{children}</main>;
}
