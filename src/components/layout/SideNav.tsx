import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Bot,
  Box,
  LayoutDashboard,
  PackageCheck,
  Presentation,
  QrCode,
  Radar,
  SlidersHorizontal,
  Sprout,
  ThermometerSun,
} from 'lucide-react';
import { NAV_MODULES, NavModuleConfig } from '../../config/navigation';

const ICON_MAP: Record<NavModuleConfig['iconName'], React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-4 w-4" />,
  Box: <Box className="h-4 w-4" />,
  Sprout: <Sprout className="h-4 w-4" />,
  Bot: <Bot className="h-4 w-4" />,
  Radar: <Radar className="h-4 w-4" />,
  ThermometerSun: <ThermometerSun className="h-4 w-4" />,
  PackageCheck: <PackageCheck className="h-4 w-4" />,
  QrCode: <QrCode className="h-4 w-4" />,
  SlidersHorizontal: <SlidersHorizontal className="h-4 w-4" />,
  Presentation: <Presentation className="h-4 w-4" />,
};

export const SideNav: React.FC = () => {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-slate-800/90 bg-[#050b12]/95">
      {/* Brand Block */}
      <div className="flex items-center gap-2.5 border-b border-slate-800/80 px-4 py-3.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/40 bg-gradient-to-br from-emerald-500/25 to-cyan-500/15 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.2)]">
          <Sprout className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-bold tracking-wide text-slate-100">
            AGRI-COTTON
          </div>
          <div className="font-mono text-[10px] tracking-widest text-emerald-400">
            ENVIROBOT OS
          </div>
        </div>
      </div>

      {/* Module Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
        <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Command Modules
        </div>
        {NAV_MODULES.map((mod) => (
          <NavLink
            key={mod.id}
            to={mod.path}
            end={mod.path === '/'}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-all ${
                isActive
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 shadow-[0_0_14px_rgba(16,185,129,0.12)]'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
              }`
            }
          >
            <span className="flex items-center gap-2.5 truncate">
              <span className="shrink-0">{ICON_MAP[mod.iconName]}</span>
              <span className="truncate">{mod.label}</span>
            </span>
            {mod.badge && (
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-300">
                {mod.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer Status */}
      <div className="border-t border-slate-800/80 p-3 text-[11px] text-slate-400">
        <div className="flex items-center justify-between">
          <span>Digital Twin Sync</span>
          <span className="flex items-center gap-1 font-mono text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            12 Hz
          </span>
        </div>
        <div className="mt-1 font-mono text-[10px] text-slate-500">
          Simulated Hardware &amp; AI · Expo Build
        </div>
      </div>
    </aside>
  );
};
