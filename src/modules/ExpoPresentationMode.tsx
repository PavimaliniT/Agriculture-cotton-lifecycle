import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pause,
  Play,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { FarmTwinCanvas } from '../components/three/FarmTwinCanvas';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { useEnvirobotStore } from '../store/useEnvirobotStore';

interface ExpoChapter {
  id: string;
  title: string;
  lifecyclePhase: string;
  techTitle: string;
  techBody: string;
  storyText: string;
  onEnter: () => void;
}

export const ExpoPresentationMode: React.FC = () => {
  const navigate = useNavigate();
  const [chapterIdx, setChapterIdx] = useState(0);
  const [autoTour, setAutoTour] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(true);

  const plots = useEnvirobotStore((s) => s.plots);
  const robots = useEnvirobotStore((s) => s.robots);
  const drones = useEnvirobotStore((s) => s.drones);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const operationalEvents = useEnvirobotStore((s) => s.operationalEvents);
  const setCameraPreset = useEnvirobotStore((s) => s.setCameraPreset);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const setLayer = useEnvirobotStore((s) => s.setLayer);
  const launchDroneMission = useEnvirobotStore((s) => s.launchDroneMission);
  const updateSimulationParams = useEnvirobotStore((s) => s.updateSimulationParams);

  const enterChapter = useCallback(
    (idx: number) => {
      updateSimulationParams({ timeScale: 2 });
      if (idx === 0) {
        setLayer('vegetationNdvi', false);
        setLayer('maturityOverlay', false);
        setLayer('stressOverlay', false);
        setLayer('irrigation', true);
        setLayer('droneScans', true);
        setCameraPreset('overview');
      } else if (idx === 1) {
        setLayer('moistureHeatmap', true);
        setLayer('irrigation', true);
        selectEntity({ type: 'weather_station', id: 'ws-north' }, true);
      } else if (idx === 2) {
        setLayer('moistureHeatmap', false);
        setLayer('vegetationNdvi', true);
        setLayer('droneScans', true);
        launchDroneMission('drn-01', 'plot-a2');
        selectEntity({ type: 'drone', id: 'drn-01' }, true);
      } else if (idx === 3) {
        setLayer('vegetationNdvi', false);
        setLayer('maturityOverlay', true);
        selectEntity({ type: 'plot', id: 'plot-a1' }, true);
      } else if (idx === 4) {
        setLayer('maturityOverlay', false);
        setLayer('robotPaths', true);
        selectEntity({ type: 'robot', id: 'rob-01' }, true);
      } else if (idx === 5) {
        selectEntity({ type: 'collection_hub', id: 'hub-01' }, true);
      }
    },
    [launchDroneMission, selectEntity, setCameraPreset, setLayer, updateSimulationParams]
  );

  const chapters: ExpoChapter[] = [
    {
      id: 'overview',
      title: '1. Autonomous Cotton Digital Twin',
      lifecyclePhase: 'Unified Ecosystem Overview',
      techTitle: 'Real-Time Digital Twin Synchronization',
      techBody:
        'A single synchronized state engine connects 6 cotton plots (144 tracked plants), autonomous rovers, UAVs, weather masts, and storage hubs at 12 Hz.',
      storyText:
        'Welcome to Agri-Cotton Envirobot—an autonomous cotton lifecycle platform spanning seedling emergence through selective harvest and bale traceability.',
      onEnter: () => enterChapter(0),
    },
    {
      id: 'iot',
      title: '2. IoT Microclimate & Smart Drip',
      lifecyclePhase: 'Field Observation → Environmental Sensing',
      techTitle: 'IoT Soil & Weather Telemetry',
      techBody:
        'Simulated subsurface NPK/moisture probes and solar weather masts continuously calculate Vapor Pressure Deficit (VPD) and trigger precision drip manifolds.',
      storyText:
        'Weather Station WS-01 and root-zone sensors monitor hydration in real time, holding irrigation on harvest-ready plots while boosting dry zones.',
      onEnter: () => enterChapter(1),
    },
    {
      id: 'drone',
      title: '3. Drone & Satellite Intelligence',
      lifecyclePhase: 'Crop Analysis → Multi-Scale Mapping',
      techTitle: '2 cm/px UAV Scans + 10m Satellite Context',
      techBody:
        'Multispectral & thermal drones fly automated grid passes to generate 24-zone NDVI/stress maps, complemented by regional Sentinel-2 satellite indicators.',
      storyText:
        'AERO-SPEC-01 is actively scanning Plot A2 overhead, projecting canopy vigor and stress heatmaps onto the 3D terrain.',
      onEnter: () => enterChapter(2),
    },
    {
      id: 'ai-vision',
      title: '4. AI Computer Vision & Maturity',
      lifecyclePhase: 'Maturity Assessment → Task Planning',
      techTitle: 'Open vs. Immature Boll Detection',
      techBody:
        'Simulated CV models classify mature open white cotton bolls separately from green immature bolls, assigning harvest confidence scores and +4 day revisit plans.',
      storyText:
        'Plot A1 has reached 94% readiness (96.4% AI confidence). Mature bolls are queued for picking while immature bolls remain protected on the plant.',
      onEnter: () => enterChapter(3),
    },
    {
      id: 'robotics',
      title: '5. Selective Autonomous Harvesting',
      lifecyclePhase: 'Robot Navigation → Selective Picking',
      techTitle: 'Inter-Row Precision Robotics',
      techBody:
        'HARV-ALPHA-01 navigates serpentine inter-row lanes, aims its vision scanner at each plant, and picks only open bolls into its onboard cotton hopper.',
      storyText:
        'Watch HARV-ALPHA-01 move row-by-row in Plot A1—white open bolls disappear as they are collected, while immature green bolls stay intact.',
      onEnter: () => enterChapter(4),
    },
    {
      id: 'traceability',
      title: '6. Weighing, Grading & Traceability',
      lifecyclePhase: 'Collection → Weighing → Grading → Storage',
      techTitle: 'Plot-to-Bale Digital Passport',
      techBody:
        'Once full, harvesters offload at Collection Hub 01 for automated weighing, optical fiber grading (staple, micronaire), and climate-controlled storage.',
      storyText:
        'Every harvested bale receives an immutable batch ID linking back to its exact origin plot, robot operator, and quality certificate.',
      onEnter: () => enterChapter(5),
    },
  ];

  useEffect(() => {
    enterChapter(chapterIdx);
  }, [chapterIdx, enterChapter]);

  useEffect(() => {
    if (!autoTour) return;
    const timer = setInterval(() => {
      setChapterIdx((prev) => (prev + 1) % 6);
    }, 11000);
    return () => clearInterval(timer);
  }, [autoTour]);

  const activeChapter = chapters[chapterIdx];
  const totalHarvestedKg = plots.reduce((acc, p) => acc + p.harvestedKg, 0).toFixed(0);
  const avgMoisture = (
    plots.reduce((acc, p) => acc + p.soil.moisturePct, 0) / Math.max(1, plots.length)
  ).toFixed(1);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#04080c] text-slate-100">
      {/* Full-Screen 3D Farm Digital Twin */}
      <ErrorBoundary fallbackTitle="3D Expo Viewport Recovery">
        <FarmTwinCanvas autoOrbit={autoOrbit} />
      </ErrorBoundary>

      {/* Top Expo Command Banner */}
      <header className="pointer-events-none absolute inset-x-4 top-4 z-30 flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-emerald-500/35 bg-[#050b12]/88 px-4 py-2.5 backdrop-blur-md shadow-2xl">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-400 hover:text-emerald-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Command View
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-bold tracking-wide text-slate-100">
                AGRI-COTTON ENVIROBOT · EXPO LIVE SHOWCASE
              </span>
            </div>
            <p className="font-mono text-[10px] text-cyan-300">
              Simulated Hardware &amp; Deterministic AI Prototype · Sector 7G (29.2 Ha)
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-[#050b12]/88 px-3.5 py-2 font-mono text-xs backdrop-blur-md">
          <span className="text-cyan-300">Soil Avg {avgMoisture}%</span>
          <span className="text-slate-600">|</span>
          <span className="text-emerald-300">Picked {totalHarvestedKg} kg</span>
          <span className="text-slate-600">|</span>
          <span className="text-amber-300">
            Hub {collectionHub.currentLoadKg.toLocaleString()} kg
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-200">
            {robots.filter((r) => r.state !== 'idle').length} Rovers ·{' '}
            {drones.filter((d) => d.state === 'scanning').length} UAVs
          </span>
        </div>
      </header>

      {/* Top-Right Compact Live Sync Feed */}
      <aside className="pointer-events-none absolute right-4 top-24 z-30 hidden w-80 space-y-2 lg:block">
        <div className="pointer-events-auto rounded-2xl border border-slate-800/90 bg-[#050b12]/85 p-3 backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            <span>Live Twin Synchronization</span>
            <span className="font-mono">12 Hz</span>
          </div>
          <div className="space-y-1.5">
            {operationalEvents.slice(0, 3).map((evt) => (
              <div
                key={evt.id}
                className="rounded-lg border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5 text-[11px]"
              >
                <div className="font-medium text-slate-100">{evt.title}</div>
                <div className="truncate text-[10px] text-slate-400">{evt.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Bottom Guided Story & Technology Spotlight Card */}
      <footer className="pointer-events-none absolute inset-x-4 bottom-4 z-30 flex flex-col items-stretch justify-between gap-3 lg:flex-row lg:items-end">
        <div className="pointer-events-auto max-w-2xl rounded-2xl border border-emerald-500/40 bg-[#050b12]/92 p-4 backdrop-blur-md shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
              CHAPTER {chapterIdx + 1} / {chapters.length} · {activeChapter.lifecyclePhase}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoOrbit((v) => !v)}
                className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] transition ${
                  autoOrbit
                    ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-700 bg-slate-800/80 text-slate-400'
                }`}
              >
                <RotateCw className="h-3 w-3" /> Orbit
              </button>
              <button
                type="button"
                onClick={() => setAutoTour((v) => !v)}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  autoTour
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-800/80 text-slate-300'
                }`}
              >
                {autoTour ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {autoTour ? 'Auto-Tour ON' : 'Auto-Tour Paused'}
              </button>
            </div>
          </div>

          <h2 className="mt-2 text-lg font-bold text-slate-100">{activeChapter.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{activeChapter.storyText}</p>

          <div className="mt-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200">
              <Cpu className="h-3.5 w-3.5" />
              <span>{activeChapter.techTitle}</span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-300">{activeChapter.techBody}</p>
          </div>

          {/* Step Controls */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {chapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setAutoTour(false);
                    setChapterIdx(idx);
                  }}
                  className={`h-2 rounded-full transition-all ${
                    idx === chapterIdx
                      ? 'w-6 bg-emerald-400'
                      : 'w-2 bg-slate-700 hover:bg-slate-500'
                  }`}
                  title={ch.title}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAutoTour(false);
                  setChapterIdx((prev) => (prev - 1 + chapters.length) % chapters.length);
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoTour(false);
                  setChapterIdx((prev) => (prev + 1) % chapters.length);
                }}
                className="flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-200 hover:bg-emerald-500/30"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
