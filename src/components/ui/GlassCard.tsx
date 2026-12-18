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
      className={`rounded-xl border backdrop-blur-md transition-all duration-200 ${
        active
          ? 'border-emerald-400/60 bg-slate-900/90 shadow-[0_0_24px_rgba(16,185,129,0.14)]'
          : 'border-slate-800/90 bg-[#081019]/85 hover:border-slate-700/90'
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
