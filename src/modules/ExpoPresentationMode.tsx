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
import { FarmMinimap } from '../components/layout/FarmMinimap';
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
        setCameraPreset('isometric');
      } else if (idx === 1) {
        setLayer('moistureHeatmap', true);
        setLayer('soilSensors', true);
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
        setLayer('collectionPoints', true);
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
        'A synchronized state engine connects 6 sunlit cotton plots (144 tracked plants), autonomous rovers, UAVs, weather masts, and storage hubs at 12 Hz.',
      storyText:
        'Welcome to Agri-Cotton Envirobot—a bright, realistic digital twin spanning cotton seedling emergence through selective harvest and bale traceability.',
      onEnter: () => enterChapter(0),
    },
    {
      id: 'iot',
      title: '2. IoT Microclimate & Smart Drip',
      lifecyclePhase: 'Field Observation → Environmental Sensing',
      techTitle: 'IoT Soil & Weather Telemetry',
      techBody:
        'Subsurface moisture/NPK probes and solar weather masts calculate Vapor Pressure Deficit (VPD) and trigger precision drip manifolds.',
      storyText:
        'Weather Station WS-01 and distributed field sensors monitor soil hydration in real time, holding irrigation on harvest-ready plots while boosting dry zones.',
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
        'AERO-SPEC-01 is actively scanning Plot A2 overhead, projecting canopy vigor and stress heatmaps onto the sunlit terrain.',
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
        'Plot A1 has reached 94% readiness (96.4% AI confidence). White mature bolls are queued for picking while green immature bolls remain protected.',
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
        'Every harvested bale receives a traceable batch ID linking back to its exact origin plot, robot operator, and quality certificate.',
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
    <div className="relative h-screen w-screen overflow-hidden bg-[#cbe7f7] text-slate-900">
      {/* Full-Screen Daytime 3D Farm Digital Twin */}
      <ErrorBoundary fallbackTitle="3D Expo Viewport Recovery">
        <FarmTwinCanvas autoOrbit={autoOrbit} />
      </ErrorBoundary>

      {/* Top Expo Command Banner */}
      <header className="pointer-events-none absolute inset-x-4 top-4 z-40 flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/92 px-4 py-2.5 shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Command View
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-700" />
              <span className="text-sm font-bold tracking-wide text-slate-900">
                AGRI-COTTON ENVIROBOT · EXPO LIVE SHOWCASE
              </span>
            </div>
            <p className="font-mono text-[10px] font-medium text-emerald-700">
              Simulated Hardware &amp; Deterministic AI Prototype · Sector 7G (29.2 Ha)
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white/92 px-3.5 py-2 font-mono text-xs font-semibold shadow-lg backdrop-blur-md">
          <span className="text-sky-700">Soil Avg {avgMoisture}%</span>
          <span className="text-slate-300">|</span>
          <span className="text-emerald-700">Picked {totalHarvestedKg} kg</span>
          <span className="text-slate-300">|</span>
          <span className="text-amber-700">
            Hub {collectionHub.currentLoadKg.toLocaleString()} kg
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-800">
            {robots.filter((r) => r.state !== 'idle' && r.state !== 'charging').length} Rovers ·{' '}
            {drones.filter((d) => d.state === 'scanning').length} UAVs
          </span>
        </div>
      </header>

      {/* Top-Right Compact Live Sync Feed */}
      <aside className="pointer-events-none absolute right-4 top-24 z-40 hidden w-80 space-y-2 lg:block">
        <div className="pointer-events-auto rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            <span>Live Twin Synchronization</span>
            <span className="font-mono">12 Hz</span>
          </div>
          <div className="space-y-1.5">
            {operationalEvents.slice(0, 3).map((evt) => (
              <div
                key={evt.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px]"
              >
                <div className="font-semibold text-slate-900">{evt.title}</div>
                <div className="truncate text-[10px] text-slate-600">{evt.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Bottom Guided Story Card + Minimap */}
      <footer className="pointer-events-none absolute inset-x-4 bottom-4 z-40 flex flex-col items-stretch justify-between gap-3 lg:flex-row lg:items-end">
        <div className="pointer-events-auto max-w-2xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
              CHAPTER {chapterIdx + 1} / {chapters.length} · {activeChapter.lifecyclePhase}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoOrbit((v) => !v)}
                className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                  autoOrbit
                    ? 'border-sky-200 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <RotateCw className="h-3 w-3" /> Orbit
              </button>
              <button
                type="button"
                onClick={() => setAutoTour((v) => !v)}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  autoTour
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {autoTour ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {autoTour ? 'Auto-Tour ON' : 'Auto-Tour Paused'}
              </button>
            </div>
          </div>

          <h2 className="mt-2 text-lg font-bold text-slate-900">{activeChapter.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">{activeChapter.storyText}</p>

          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-900">
              <Cpu className="h-3.5 w-3.5 text-emerald-700" />
              <span>{activeChapter.techTitle}</span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-700">{activeChapter.techBody}</p>
          </div>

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
                      ? 'w-6 bg-emerald-700'
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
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
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-slate-400"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoTour(false);
                  setChapterIdx((prev) => (prev + 1) % chapters.length);
                }}
                className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <FarmMinimap />
      </footer>
    </div>
  );
};
