import React, { useMemo } from 'react';
import {
  Activity,
  Check,
  Cpu,
  Droplets,
  Eye,
  Sun,
  ThermometerSun,
  Warehouse,
  Wind,
} from 'lucide-react';
import { buildIrrigationRecommendations } from '../simulation/simulationEngine';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { CottonPlot } from '../types';
import { DataTable, TableColumn } from '../components/ui/DataTable';
import { GlassCard } from '../components/ui/GlassCard';
import { MiniSparkline } from '../components/ui/MiniSparkline';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const IoTMonitoring: React.FC = () => {
  const weatherStations = useEnvirobotStore((s) => s.weatherStations);
  const plots = useEnvirobotStore((s) => s.plots);
  const robots = useEnvirobotStore((s) => s.robots);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const iotHistory = useEnvirobotStore((s) => s.iotHistory);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const toggleLayer = useEnvirobotStore((s) => s.toggleLayer);
  const setPlotIrrigation = useEnvirobotStore((s) => s.setPlotIrrigation);

  const recommendations = useMemo(() => buildIrrigationRecommendations(plots), [plots]);

  const soilColumns: TableColumn<CottonPlot>[] = [
    {
      key: 'code',
      header: 'Zone',
      render: (p) => <span className="font-mono font-semibold text-emerald-300">{p.code}</span>,
    },
    {
      key: 'moisture',
      header: 'Moisture',
      align: 'right',
      render: (p) => (
        <span className={`font-mono ${p.soil.moisturePct < 37 ? 'text-amber-300' : 'text-cyan-300'}`}>
          {p.soil.moisturePct}%
        </span>
      ),
    },
    {
      key: 'temp',
      header: 'Soil °C',
      align: 'right',
      render: (p) => <span className="font-mono">{p.soil.temperatureC}°</span>,
    },
    {
      key: 'ph',
      header: 'pH / EC',
      align: 'right',
      render: (p) => (
        <span className="font-mono text-slate-300">
          {p.soil.ph} / {p.soil.ecMsCm}
        </span>
      ),
    },
    {
      key: 'npk',
      header: 'N-P-K (ppm)',
      align: 'right',
      render: (p) => (
        <span className="font-mono text-[11px] text-slate-300">
          {p.soil.nitrogenPpm}-{p.soil.phosphorusPpm}-{p.soil.potassiumPpm}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="IoT & Environmental Monitoring"
        subtitle="Live microclimate masts, soil sensors, automated irrigation, fleet health & storage"
        icon={<ThermometerSun className="h-4 w-4" />}
        actions={
          <button
            type="button"
            onClick={() => toggleLayer('moistureHeatmap')}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              activeLayers.moistureHeatmap
                ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 bg-slate-800/70 text-slate-400'
            }`}
          >
            3D Moisture Tint: {activeLayers.moistureHeatmap ? 'ON' : 'OFF'}
          </button>
        }
      />

      {/* Live Trend Sparklines */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <GlassCard className="p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Soil Moisture Trend</span>
            <span className="font-mono text-cyan-300">
              {iotHistory[iotHistory.length - 1]?.avgMoisturePct ?? 42}%
            </span>
          </div>
          <div className="mt-2">
            <MiniSparkline
              values={iotHistory.map((h) => h.avgMoisturePct)}
              color="#06b6d4"
            />
          </div>
        </GlassCard>
        <GlassCard className="p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Air Temp Trend</span>
            <span className="font-mono text-amber-300">
              {iotHistory[iotHistory.length - 1]?.avgTempC ?? 31}°C
            </span>
          </div>
          <div className="mt-2">
            <MiniSparkline values={iotHistory.map((h) => h.avgTempC)} color="#f59e0b" />
          </div>
        </GlassCard>
        <GlassCard className="p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Humidity Trend</span>
            <span className="font-mono text-emerald-300">
              {iotHistory[iotHistory.length - 1]?.avgHumidityPct ?? 45}%
            </span>
          </div>
          <div className="mt-2">
            <MiniSparkline
              values={iotHistory.map((h) => h.avgHumidityPct)}
              color="#10b981"
            />
          </div>
        </GlassCard>
      </div>

      {/* Weather Stations */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {weatherStations.map((ws) => {
          const isSelected = selectedEntity?.type === 'weather_station' && selectedEntity.id === ws.id;
          return (
            <GlassCard key={ws.id} active={isSelected} className="p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-100">{ws.name}</div>
                  <StatusBadge label="TELEMETRY ONLINE" tone="emerald" pulse />
                </div>
                <button
                  type="button"
                  onClick={() => selectEntity({ type: 'weather_station', id: ws.id })}
                  className="rounded border border-slate-700 bg-slate-800/80 p-1 text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
                  title="Focus Weather Mast in 3D"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="rounded bg-slate-900/70 p-2">
                  <div className="text-slate-500">Temp / RH</div>
                  <div className="text-amber-300">
                    {ws.airTempC}°C · {ws.humidityPct}%
                  </div>
                </div>
                <div className="rounded bg-slate-900/70 p-2">
                  <div className="flex items-center gap-1 text-slate-500">
                    <Wind className="h-3 w-3" /> Wind
                  </div>
                  <div className="text-slate-100">{ws.windSpeedKmh} km/h</div>
                </div>
                <div className="rounded bg-slate-900/70 p-2">
                  <div className="flex items-center gap-1 text-slate-500">
                    <Sun className="h-3 w-3" /> Solar
                  </div>
                  <div className="text-cyan-300">{ws.solarIrradianceWm2} W/m²</div>
                </div>
              </div>
              <div className="mt-2 font-mono text-[10px] text-slate-400">
                VPD: {ws.vpdKpa} kPa · 24h Rain: {ws.rainfallMm24h} mm
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Automated Irrigation Recommendations */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center gap-2">
          <Droplets className="h-4 w-4 text-cyan-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Automated Irrigation Recommendations
          </h3>
        </div>
        <div className="space-y-2">
          {recommendations.map((rec) => {
            const plot = plots.find((p) => p.id === rec.plotId);
            const alreadyApplied = plot?.irrigationMode === rec.recommendedMode;
            return (
              <div
                key={rec.plotId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/55 px-3 py-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-300">PLOT {rec.plotCode}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                      {rec.recommendedMode.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{rec.reason}</p>
                </div>
                <button
                  type="button"
                  disabled={alreadyApplied}
                  onClick={() => setPlotIrrigation(rec.plotId, rec.recommendedMode)}
                  className={`flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                    alreadyApplied
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 opacity-75'
                      : 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                  }`}
                >
                  <Check className="h-3 w-3" /> {alreadyApplied ? 'Synced' : 'Apply'}
                </button>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Storage Environment & Robot Machine Health */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <GlassCard
          onClick={() => selectEntity({ type: 'collection_hub', id: collectionHub.id })}
          className="p-3.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
              <Warehouse className="h-4 w-4 text-emerald-400" />
              <span>Storage Environment Monitor (Hub 01)</span>
            </div>
            <StatusBadge label="CLIMATE SEALED" tone="emerald" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded bg-slate-900/70 p-2">
              <div className="text-slate-500">Chamber</div>
              <div className="text-slate-100">{collectionHub.storageEnv.chamberTempC}°C</div>
            </div>
            <div className="rounded bg-slate-900/70 p-2">
              <div className="text-slate-500">Chamber RH</div>
              <div className="text-cyan-300">{collectionHub.storageEnv.chamberHumidityPct}%</div>
            </div>
            <div className="rounded bg-slate-900/70 p-2">
              <div className="text-slate-500">Bale MC</div>
              <div className="text-emerald-300">
                {collectionHub.storageEnv.baleEquilibriumMoisturePct}%
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <span>Robot Machine Health Telemetry</span>
          </div>
          <div className="mt-2.5 space-y-1.5 font-mono text-[11px]">
            {robots.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded bg-slate-900/60 px-2 py-1">
                <span className="text-slate-200">{r.callsign}</span>
                <span className="text-slate-400">
                  <Activity className="mr-1 inline h-3 w-3 text-emerald-400" />
                  {r.machineHealth.motorTempC}°C · {r.machineHealth.actuatorHealthPct}% · Bat{' '}
                  <span className="text-cyan-300">{Math.round(r.batteryPct)}%</span>
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Soil Zones Table */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
          Subsurface Soil Sensor Nodes (Click Row to Focus 3D Plot)
        </h3>
        <DataTable
          columns={soilColumns}
          rows={plots}
          rowKey={(p) => p.id}
          selectedKey={selectedEntity?.type === 'plot' ? selectedEntity.id : null}
          onRowClick={(p) => selectEntity({ type: 'plot', id: p.id })}
        />
      </div>
    </div>
  );
};
