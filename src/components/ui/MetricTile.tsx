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
  emerald: 'border-l-emerald-600',
  cyan: 'border-l-sky-600',
  amber: 'border-l-amber-500',
  rose: 'border-l-rose-500',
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
      ? 'text-emerald-700'
      : deltaTone === 'warning'
        ? 'text-amber-700'
        : 'text-slate-500';

  return (
    <GlassCard className={`p-3.5 border-l-4 ${ACCENT_BORDER[accentColor]}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        {icon && <span className="text-emerald-700/80">{icon}</span>}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-mono text-2xl font-bold tracking-tight text-slate-900">
          {value}
        </span>
        {unit && <span className="font-mono text-xs text-slate-500">{unit}</span>}
      </div>
      {delta && <p className={`mt-1 text-[11px] font-medium ${deltaClass}`}>{delta}</p>}
    </GlassCard>
  );
};
