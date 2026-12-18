import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';
import { FarmTwinCanvas } from '../three/FarmTwinCanvas';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { NotificationToast } from '../ui/NotificationToast';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';
import { TwinOverlayControls } from './TwinOverlayControls';

export const CommandLayout: React.FC = () => {
  const location = useLocation();
  const isFullTwinRoute = location.pathname === '/digital-twin';
  const twinStageExpanded = useEnvirobotStore((s) => s.twinStageExpanded);

  const showFull3D = isFullTwinRoute || twinStageExpanded;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#04080c] text-slate-100">
      <SideNav />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />

        <main className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Persistent Interactive 3D Digital Twin Stage */}
          <section
            className={`relative transition-all duration-300 ${
              showFull3D
                ? 'h-full w-full flex-1'
                : 'h-[42vh] w-full shrink-0 border-b border-slate-800/90 lg:h-full lg:w-[54%] lg:border-b-0 lg:border-r'
            }`}
          >
            <ErrorBoundary fallbackTitle="3D Digital Twin Recovery">
              <FarmTwinCanvas />
            </ErrorBoundary>
            <TwinOverlayControls isFullTwinRoute={isFullTwinRoute} />
          </section>

          {/* Module Command Panel */}
          {!twinStageExpanded && (
            <section
              className={
                isFullTwinRoute
                  ? 'pointer-events-none absolute right-4 top-16 bottom-14 z-20 hidden w-80 xl:block'
                  : 'min-h-0 flex-1 overflow-y-auto hud-grid-bg p-4 lg:p-5'
              }
            >
              <div className={isFullTwinRoute ? 'pointer-events-auto h-full overflow-y-auto' : ''}>
                <ErrorBoundary fallbackTitle="Module Panel Error">
                  <Outlet />
                </ErrorBoundary>
              </div>
            </section>
          )}
        </main>
      </div>
      <NotificationToast />
    </div>
  );
};
