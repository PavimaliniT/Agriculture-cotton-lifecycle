import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Bot,
  Box,
  Factory,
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
  Factory: <Factory className="h-4 w-4" />,
  QrCode: <QrCode className="h-4 w-4" />,
  SlidersHorizontal: <SlidersHorizontal className="h-4 w-4" />,
  Presentation: <Presentation className="h-4 w-4" />,
};

export const SideNav: React.FC = () => {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-slate-200 bg-white">
      {/* Brand Block */}
      <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-700 text-white shadow-sm">
          <Sprout className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-bold tracking-wide text-slate-900">
            AGRI-COTTON
          </div>
          <div className="font-mono text-[10px] font-semibold tracking-widest text-emerald-700">
            ENVIROBOT OS
          </div>
        </div>
      </div>

      {/* Module Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
        <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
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
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 shadow-sm'
                  : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <span className="flex items-center gap-2.5 truncate">
              <span className="shrink-0">{ICON_MAP[mod.iconName]}</span>
              <span className="truncate">{mod.label}</span>
            </span>
            {mod.badge && (
              <span className="rounded bg-emerald-700 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white">
                {mod.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer Status */}
      <div className="border-t border-slate-200 bg-slate-50/80 p-3 text-[11px] text-slate-600">
        <div className="flex items-center justify-between">
          <span>Digital Twin Sync</span>
          <span className="flex items-center gap-1 font-mono font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
            12 Hz
          </span>
        </div>
        <div className="mt-1 font-mono text-[10px] text-slate-500">
          Simulated Hardware &amp; AI · Daytime Twin
        </div>
      </div>
    </aside>
  );
};
