import React, { useMemo } from 'react';
import {
  Activity,
  Check,
  Cpu,
  Droplets,
  Eye,
  Radio,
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
  const iotSensors = useEnvirobotStore((s) => s.iotSensors);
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
      render: (p) => <span className="font-mono font-bold text-emerald-800">{p.code}</span>,
    },
    {
      key: 'moisture',
      header: 'Moisture',
      align: 'right',
      render: (p) => (
        <span className={`font-mono font-semibold ${p.soil.moisturePct < 37 ? 'text-amber-700' : 'text-sky-700'}`}>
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
        <span className="font-mono text-slate-700">
          {p.soil.ph} / {p.soil.ecMsCm}
        </span>
      ),
    },
    {
      key: 'npk',
      header: 'N-P-K (ppm)',
      align: 'right',
      render: (p) => (
        <span className="font-mono text-[11px] text-slate-700">
          {p.soil.nitrogenPpm}-{p.soil.phosphorusPpm}-{p.soil.potassiumPpm}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="IoT & Environmental Monitoring"
        subtitle="Field soil probes, weather masts, automated irrigation, fleet health & storage"
        icon={<ThermometerSun className="h-4 w-4" />}
        actions={
          <button
            type="button"
            onClick={() => toggleLayer('soilSensors')}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              activeLayers.soilSensors
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            3D Sensors: {activeLayers.soilSensors ? 'ON' : 'OFF'}
          </button>
        }
      />

      {/* Live Trend Sparklines */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <GlassCard className="p-3">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span>Soil Moisture Trend</span>
            <span className="font-mono font-bold text-sky-700">
              {iotHistory[iotHistory.length - 1]?.avgMoisturePct ?? 42}%
            </span>
          </div>
          <div className="mt-2">
            <MiniSparkline values={iotHistory.map((h) => h.avgMoisturePct)} color="#0284c7" />
          </div>
        </GlassCard>
        <GlassCard className="p-3">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span>Air Temp Trend</span>
            <span className="font-mono font-bold text-amber-700">
              {iotHistory[iotHistory.length - 1]?.avgTempC ?? 31}°C
            </span>
          </div>
          <div className="mt-2">
            <MiniSparkline values={iotHistory.map((h) => h.avgTempC)} color="#d97706" />
          </div>
        </GlassCard>
        <GlassCard className="p-3">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span>Humidity Trend</span>
            <span className="font-mono font-bold text-emerald-700">
              {iotHistory[iotHistory.length - 1]?.avgHumidityPct ?? 45}%
            </span>
          </div>
          <div className="mt-2">
            <MiniSparkline values={iotHistory.map((h) => h.avgHumidityPct)} color="#15803d" />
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
                  <div className="mb-1 text-xs font-bold text-slate-900">{ws.name}</div>
                  <StatusBadge label="TELEMETRY ONLINE" tone="emerald" pulse />
                </div>
                <button
                  type="button"
                  onClick={() => selectEntity({ type: 'weather_station', id: ws.id })}
                  className="rounded border border-slate-200 bg-slate-50 p-1 text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
                  title="Focus Weather Mast in 3D"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="rounded bg-slate-50 p-2">
                  <div className="text-slate-500">Temp / RH</div>
                  <div className="font-semibold text-amber-700">
                    {ws.airTempC}°C · {ws.humidityPct}%
                  </div>
                </div>
                <div className="rounded bg-slate-50 p-2">
                  <div className="flex items-center gap-1 text-slate-500">
                    <Wind className="h-3 w-3" /> Wind
                  </div>
                  <div className="font-semibold text-slate-900">{ws.windSpeedKmh} km/h</div>
                </div>
                <div className="rounded bg-slate-50 p-2">
                  <div className="flex items-center gap-1 text-slate-500">
                    <Sun className="h-3 w-3" /> Solar
                  </div>
                  <div className="font-semibold text-sky-700">{ws.solarIrradianceWm2} W/m²</div>
                </div>
              </div>
              <div className="mt-2 font-mono text-[10px] text-slate-500">
                VPD: {ws.vpdKpa} kPa · 24h Rain: {ws.rainfallMm24h} mm
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Distributed Field IoT Sensor Nodes (Soil, Temp/RH, Irrigation Valves) */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center gap-2">
          <Radio className="h-4 w-4 text-emerald-700" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Field IoT Sensor Network (Click to Focus in 3D)
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {iotSensors.map((sensor) => {
            const isSel = selectedEntity?.type === 'iot_sensor' && selectedEntity.id === sensor.id;
            return (
              <button
                key={sensor.id}
                type="button"
                onClick={() => selectEntity({ type: 'iot_sensor', id: sensor.id })}
                className={`flex items-center justify-between rounded-lg border p-2 text-left text-xs transition ${
                  isSel
                    ? 'border-emerald-600 bg-emerald-50'
                    : 'border-slate-200 bg-slate-50/70 hover:border-emerald-400 hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono font-bold text-slate-900">
                    {sensor.code} · {sensor.primaryReading}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">{sensor.locationLabel}</div>
                </div>
                <StatusBadge
                  label={sensor.status.replace('_', ' ').toUpperCase()}
                  tone={sensor.status === 'warning' ? 'amber' : sensor.status === 'active_flow' ? 'cyan' : 'emerald'}
                />
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Automated Irrigation Recommendations */}
      <GlassCard className="p-3.5">
        <div className="mb-2.5 flex items-center gap-2">
          <Droplets className="h-4 w-4 text-sky-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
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
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-800">PLOT {rec.plotCode}</span>
                    <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-800">
                      {rec.recommendedMode.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-600">{rec.reason}</p>
                </div>
                <button
                  type="button"
                  disabled={alreadyApplied}
                  onClick={() => setPlotIrrigation(rec.plotId, rec.recommendedMode)}
                  className={`flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                    alreadyApplied
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-80'
                      : 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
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
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Warehouse className="h-4 w-4 text-emerald-700" />
              <span>Storage Environment (Hub 01)</span>
            </div>
            <StatusBadge label="CLIMATE SEALED" tone="emerald" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded bg-slate-50 p-2">
              <div className="text-slate-500">Chamber</div>
              <div className="font-semibold text-slate-900">{collectionHub.storageEnv.chamberTempC}°C</div>
            </div>
            <div className="rounded bg-slate-50 p-2">
              <div className="text-slate-500">Chamber RH</div>
              <div className="font-semibold text-sky-700">{collectionHub.storageEnv.chamberHumidityPct}%</div>
            </div>
            <div className="rounded bg-slate-50 p-2">
              <div className="text-slate-500">Bale MC</div>
              <div className="font-semibold text-emerald-700">
                {collectionHub.storageEnv.baleEquilibriumMoisturePct}%
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Cpu className="h-4 w-4 text-sky-700" />
            <span>Robot Machine Health Telemetry</span>
          </div>
          <div className="mt-2.5 space-y-1.5 font-mono text-[11px]">
            {robots.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded bg-slate-50 px-2 py-1">
                <span className="font-semibold text-slate-900">{r.callsign}</span>
                <span className="text-slate-600">
                  <Activity className="mr-1 inline h-3 w-3 text-emerald-600" />
                  {r.machineHealth.motorTempC}°C · {r.machineHealth.actuatorHealthPct}% · Bat{' '}
                  <span className="font-semibold text-sky-700">{Math.round(r.batteryPct)}%</span>
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">
          Subsurface Soil Sensor Zones (Click Row to Focus 3D Plot)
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
