import React from 'react';
import { Eye, Sun, ThermometerSun, Wind } from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { CottonPlot } from '../types';
import { DataTable, TableColumn } from '../components/ui/DataTable';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const IoTMonitoring: React.FC = () => {
  const weatherStations = useEnvirobotStore((s) => s.weatherStations);
  const plots = useEnvirobotStore((s) => s.plots);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const activeLayers = useEnvirobotStore((s) => s.activeLayers);
  const toggleLayer = useEnvirobotStore((s) => s.toggleLayer);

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
        subtitle="Microclimate weather masts & subsurface soil NPK/moisture telemetry"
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
