import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { m } from '@/messages';

/** Round back arrow. An installed app has no browser back button, so every inner screen shows one. */
export function BackLink({ href, label, className = '' }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={m.common.backTo(label)}
      className={`bg-surface text-ink hover:bg-surface-2 active:bg-surface-2 flex size-12 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${className}`}
    >
      <ArrowLeft className="size-[22px] rtl:rotate-180" strokeWidth={2.4} aria-hidden />
    </Link>
  );
}
