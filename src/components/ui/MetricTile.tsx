import React from 'react';
import { GlassCard } from './GlassCard';

interface MetricTileProps {
  label: string;
  value: string | number;
  unit?: string;
  delta?: string;
  deltaTone?: 'positive' | 'warning' | 'neutral';
  icon?: React.ReactNode;
  accentColor?: 'emerald' | 'cyan' | 'amber' | 'rose';
}

const ACCENT_BORDER: Record<NonNullable<MetricTileProps['accentColor']>, string> = {
  emerald: 'from-emerald-500/20 to-transparent border-l-emerald-400',
  cyan: 'from-cyan-500/20 to-transparent border-l-cyan-400',
  amber: 'from-amber-500/20 to-transparent border-l-amber-400',
  rose: 'from-rose-500/20 to-transparent border-l-rose-400',
};

export const MetricTile: React.FC<MetricTileProps> = ({
  label,
  value,
  unit,
  delta,
  deltaTone = 'neutral',
  icon,
  accentColor = 'emerald',
}) => {
  const deltaClass =
    deltaTone === 'positive'
      ? 'text-emerald-400'
      : deltaTone === 'warning'
        ? 'text-amber-400'
        : 'text-slate-400';

  return (
    <GlassCard className={`p-3.5 border-l-2 bg-gradient-to-br ${ACCENT_BORDER[accentColor]}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
        {icon && <span className="text-slate-400">{icon}</span>}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-mono text-2xl font-semibold tracking-tight text-slate-100">
          {value}
        </span>
        {unit && <span className="font-mono text-xs text-slate-400">{unit}</span>}
      </div>
      {delta && <p className={`mt-1 text-[11px] font-medium ${deltaClass}`}>{delta}</p>}
    </GlassCard>
  );
};
