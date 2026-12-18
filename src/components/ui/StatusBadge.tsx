import React from 'react';

type BadgeTone = 'emerald' | 'cyan' | 'amber' | 'rose' | 'slate';

const TONE_CLASSES: Record<BadgeTone, string> = {
  emerald: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  cyan: 'border-cyan-500/35 bg-cyan-500/15 text-cyan-300',
  amber: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  rose: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
  slate: 'border-slate-600/50 bg-slate-700/30 text-slate-300',
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  pulse?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'emerald',
  pulse = false,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${TONE_CLASSES[tone]}`}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {label}
    </span>
  );
};
