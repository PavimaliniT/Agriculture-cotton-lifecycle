import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  active = false,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border backdrop-blur-sm transition-all duration-200 ${
        active
          ? 'border-emerald-600 bg-white shadow-md ring-2 ring-emerald-500/15'
          : 'border-slate-200/90 bg-white/95 shadow-sm hover:border-emerald-300'
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
