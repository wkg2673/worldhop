import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Flame,
  Lock,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { ACHIEVEMENTS, TIER_STYLES } from '../../data/achievements';
import { formatDate, formatInt, cn } from '../../lib/utils';
import type { AchievementTier, GameMode } from '../../types';
import { TopBar, type NavTarget } from '../layout/TopBar';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { ProgressBar } from '../ui/ProgressBar';
import { Segmented } from '../ui/Segmented';

type Filter = 'all' | 'unlocked' | 'locked';

const TIER_ORDER: Record<AchievementTier, number> = {
  bronze: 0,
  silver: 1,
  gold: 2,
  diamond: 3,
};

const TIER_DOT: Record<AchievementTier, string> = {
  bronze: 'bg-amber-300',
  silver: 'bg-slate-200',
  gold: 'bg-yellow-300',
  diamond: 'bg-cyan-300',
};

interface AchievementsScreenProps {
  onNavigate: (target: NavTarget) => void;
  onPlay: (mode: GameMode) => void;
}

export function AchievementsScreen({ onNavigate, onPlay }: AchievementsScreenProps) {
  const { progress } = useProgress();
  const [filter, setFilter] = useState<Filter>('all');

  const unlockedCount = useMemo(
    () => ACHIEVEMENTS.filter((achievement) => progress.achievements[achievement.id]).length,
    [progress.achievements],
  );

  const list = useMemo(() => {
    const decorated = ACHIEVEMENTS.map((achievement) => {
      const unlockedAt = progress.achievements[achievement.id] ?? null;
      const value = Math.min(achievement.metric(progress), achievement.target);
      return { achievement, unlockedAt, value };
    });
    const filtered = decorated.filter(({ unlockedAt }) => {
      if (filter === 'unlocked') return Boolean(unlockedAt);
      if (filter === 'locked') return !unlockedAt;
      return true;
    });
    return filtered.sort((a, b) => {
      if (Boolean(a.unlockedAt) !== Boolean(b.unlockedAt)) {
        return a.unlockedAt ? -1 : 1;
      }
      if (a.unlockedAt && b.unlockedAt) {
        return (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? '');
      }
      return TIER_ORDER[a.achievement.tier] - TIER_ORDER[b.achievement.tier];
    });
  }, [filter, progress]);

  return (
    <div className="relative min-h-dvh pb-16">
      <TopBar active="achievements" onNavigate={onNavigate} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Chip tone="amber">
              <Trophy className="h-3 w-3" />
              Trophy room
            </Chip>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Achievements
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/45">
              {unlockedCount === ACHIEVEMENTS.length
                ? 'Every badge collected. You are a true worldhopper.'
                : `${ACHIEVEMENTS.length - unlockedCount} badges still out there. Chase the next one.`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="md" onClick={() => onPlay('classic')}>
              <Flame className="h-4 w-4" />
              Play now
            </Button>
          </div>
        </div>

        <section className="glass relative mt-6 overflow-hidden rounded-3xl p-5 sm:p-6">
          <div className="absolute -right-20 -top-24 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-400/20 to-orange-500/10 text-amber-300 shadow-[0_0_40px_-12px_rgba(251,191,36,0.65)]">
                <Trophy className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-3xl font-semibold leading-none text-white">
                  {unlockedCount}
                  <span className="text-lg text-white/30"> / {ACHIEVEMENTS.length}</span>
                </p>
                <p className="mt-1 text-xs text-white/40">
                  {Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}% of the trophy room
                </p>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-2 sm:max-w-sm">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-white/35">
                <span>Collection progress</span>
                <span>{unlockedCount}/{ACHIEVEMENTS.length}</span>
              </div>
              <ProgressBar
                value={unlockedCount}
                max={ACHIEVEMENTS.length}
                className="h-2"
                barClassName="from-amber-300 via-yellow-300 to-orange-400"
              />
              <div className="flex gap-3 text-[10px] text-white/35">
                {(['bronze', 'silver', 'gold', 'diamond'] as AchievementTier[]).map((tier) => {
                  const count = ACHIEVEMENTS.filter((achievement) => achievement.tier === tier).length;
                  const earned = ACHIEVEMENTS.filter(
                    (achievement) =>
                      achievement.tier === tier && progress.achievements[achievement.id],
                  ).length;
                  return (
                    <span key={tier} className="inline-flex items-center gap-1">
                      <span className={cn('h-1.5 w-1.5 rounded-full', TIER_DOT[tier])} />
                      {earned}/{count} {TIER_STYLES[tier].label.toLowerCase()}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Segmented
            ariaLabel="Filter achievements"
            options={[
              { value: 'all' as Filter, label: 'All' },
              { value: 'unlocked' as Filter, label: 'Unlocked' },
              { value: 'locked' as Filter, label: 'Locked' },
            ]}
            value={filter}
            onChange={setFilter}
          />
          <span className="text-[11px] text-white/30">
            {list.length} {list.length === 1 ? 'badge' : 'badges'}
          </span>
        </div>

        {list.length === 0 ? (
          <div className="glass mt-4 flex flex-col items-center justify-center gap-3 rounded-3xl px-6 py-16 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.03]">
              {filter === 'unlocked' ? (
                <Sparkles className="h-6 w-6 text-white/25" />
              ) : (
                <Check className="h-6 w-6 text-white/25" />
              )}
            </span>
            <p className="font-display text-base font-semibold text-white">
              {filter === 'unlocked' ? 'No badges unlocked yet' : 'All badges unlocked'}
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-white/40">
              {filter === 'unlocked'
                ? 'Finish your first game to unlock First Hop — it is only the beginning.'
                : 'Every achievement is yours. The world has been well and truly hopped.'}
            </p>
            <Button variant="primary" size="sm" onClick={() => onPlay('classic')}>
              Play a game
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map(({ achievement, unlockedAt, value }, index) => {
              const tier = TIER_STYLES[achievement.tier];
              const unlocked = Boolean(unlockedAt);
              return (
                <motion.article
                  key={achievement.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.025, 0.4) }}
                  className={cn(
                    'group relative overflow-hidden rounded-2xl border p-4 transition-colors',
                    unlocked
                      ? cn('bg-white/[0.045]', tier.border, tier.glow)
                      : 'border-white/[0.06] bg-white/[0.015]',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        'grid h-11 w-11 shrink-0 place-items-center rounded-xl border',
                        unlocked
                          ? cn(tier.bg, tier.border)
                          : 'border-white/[0.06] bg-white/[0.025]',
                      )}
                    >
                      {unlocked ? (
                        <Trophy className={cn('h-5 w-5', tier.text)} />
                      ) : (
                        <Lock className="h-4 w-4 text-white/20" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2
                          className={cn(
                            'truncate font-display text-sm font-semibold',
                            unlocked ? 'text-white' : 'text-white/55',
                          )}
                        >
                          {achievement.title}
                        </h2>
                        <span
                          className={cn(
                            'shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em]',
                            unlocked
                              ? cn(tier.text, tier.bg, tier.border)
                              : 'border-white/[0.08] bg-white/[0.02] text-white/25',
                          )}
                        >
                          {tier.label}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/40">
                        {achievement.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-white/35">
                      <span>
                        {unlocked ? 'Unlocked' : 'Progress'}
                        {unlockedAt ? ` · ${formatDate(unlockedAt)}` : ''}
                      </span>
                      <span className="tabular-nums">
                        {formatInt(value)} / {formatInt(achievement.target)}
                        {achievement.unit ? ` ${achievement.unit}` : ''}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={cn(
                          'h-full rounded-full bg-gradient-to-r transition-[width] duration-700',
                          unlocked
                            ? 'from-amber-300 to-orange-400'
                            : 'from-violet-400/70 to-teal-300/60',
                        )}
                        style={{
                          width: `${Math.max(2, (value / achievement.target) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {!unlocked ? (
                    <div className="mt-3 flex items-center gap-1.5 border-t border-white/[0.05] pt-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/25">
                      <Lock className="h-3 w-3" />
                      {Math.max(0, achievement.target - value)} to go
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center gap-1.5 border-t border-white/[0.05] pt-2.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
                      <Check className={cn('h-3 w-3', tier.text)} />
                      <span className={tier.text}>Earned</span>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
