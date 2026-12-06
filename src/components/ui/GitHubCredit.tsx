import { ArrowUpRight, Github } from 'lucide-react';
import { cn } from '../../lib/utils';

export const GITHUB_PROFILE_URL = 'https://github.com/wkg2673';

/**
 * Small, reusable credit link for the project author. Opens the GitHub profile
 * in a new tab and is labelled for screen readers.
 */
export function GitHubCredit({
  className,
  showArrow = true,
}: {
  className?: string;
  showArrow?: boolean;
}) {
  return (
    <a
      href={GITHUB_PROFILE_URL}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="wkg2673 on GitHub"
      title="wkg2673 on GitHub"
      className={cn(
        'group inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-white/45 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white/80',
        className,
      )}
    >
      <Github className="h-3.5 w-3.5" />
      <span>wkg2673</span>
      {showArrow ? (
        <ArrowUpRight className="h-3 w-3 opacity-40 transition group-hover:opacity-90" />
      ) : null}
    </a>
  );
}
