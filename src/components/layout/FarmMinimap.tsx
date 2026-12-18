import React from 'react';
import { GROWTH_STAGE_META } from '../../config/sceneConfig';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

// Maps 3D world X [-28..36] and Z [-22..25] into SVG viewBox [0..140] x [0..100]
const mapX = (x: number) => ((x + 28) / 64) * 140;
const mapZ = (z: number) => ((z + 22) / 47) * 100;

export const FarmMinimap: React.FC = () => {
  const plots = useEnvirobotStore((s) => s.plots);
  const robots = useEnvirobotStore((s) => s.robots);
  const drones = useEnvirobotStore((s) => s.drones);
  const chargingStation = useEnvirobotStore((s) => s.chargingStation);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const selectedEntity = useEnvirobotStore((s) => s.selectedEntity);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);

  return (
    <div className="pointer-events-auto w-44 rounded-xl border border-slate-200 bg-white/92 p-2 shadow-lg backdrop-blur-md">
      <div className="mb-1 flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-600">
        <span>Farm Minimap</span>
        <span className="font-mono text-emerald-700">29.2 Ha</span>
      </div>

      <svg
        viewBox="0 0 140 100"
        className="h-24 w-full rounded-lg border border-slate-200 bg-[#e6efe3]"
      >
        {/* Central Roads */}
        <rect x="4" y={mapZ(-1.8)} width="132" height="8" fill="#d8cfc0" rx="1" />
        <rect x={mapX(-17.7)} y="8" width="4" height="84" fill="#d8cfc0" />
        <rect x={mapX(16.3)} y="8" width="4" height="84" fill="#d8cfc0" />

        {/* Cotton Plots */}
        {plots.map((plot) => {
          const w = (plot.size[0] / 56) * 140;
          const h = (plot.size[1] / 44) * 100;
          const x = mapX(plot.position[0]) - w / 2;
          const y = mapZ(plot.position[2]) - h / 2;
          const isSelected = selectedEntity?.type === 'plot' && selectedEntity.id === plot.id;
          const stageColor = GROWTH_STAGE_META[plot.growthStage].color;

          return (
            <g
              key={plot.id}
              onClick={() => selectEntity({ type: 'plot', id: plot.id })}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="2"
                fill={stageColor}
                fillOpacity={isSelected ? 0.85 : 0.45}
                stroke={isSelected ? '#14532d' : '#475569'}
                strokeWidth={isSelected ? 1.5 : 0.6}
              />
              <text
                x={x + w / 2}
                y={y + h / 2 + 2.5}
                textAnchor="middle"
                fontSize="6.5"
                fontWeight="bold"
                fontFamily="monospace"
                fill={isSelected ? '#ffffff' : '#0f172a'}
              >
                {plot.code}
              </text>
            </g>
          );
        })}

        {/* Solar Charging Dock */}
        <rect
          x={mapX(chargingStation.position[0]) - 6}
          y={mapZ(chargingStation.position[2]) - 6}
          width="12"
          height="12"
          rx="2"
          fill="#0284c7"
          className="cursor-pointer"
          onClick={() => selectEntity({ type: 'charging_station', id: chargingStation.id })}
        />

        {/* Collection Hub */}
        <rect
          x={mapX(collectionHub.position[0]) - 6}
          y={mapZ(collectionHub.position[2]) - 6}
          width="12"
          height="12"
          rx="2"
          fill="#166534"
          className="cursor-pointer"
          onClick={() => selectEntity({ type: 'collection_hub', id: collectionHub.id })}
        />

        {/* 7-Station Processing Line */}
        <rect
          x={mapX(31.5) - 4}
          y={mapZ(-11)}
          width="8"
          height="52"
          rx="1.5"
          fill="#0284c7"
          className="cursor-pointer"
          onClick={() => selectEntity({ type: 'processing_station', id: 'sorter' })}
        />

        {/* Live Robots */}
        {robots.map((r) => (
          <circle
            key={r.id}
            cx={mapX(r.position[0])}
            cy={mapZ(r.position[2])}
            r="2.4"
            fill="#f59e0b"
            stroke="#ffffff"
            strokeWidth="0.7"
            className="cursor-pointer"
            onClick={() => selectEntity({ type: 'robot', id: r.id })}
          />
        ))}

        {/* Live Drones */}
        {drones.map((d) => (
          <circle
            key={d.id}
            cx={mapX(d.position[0])}
            cy={mapZ(d.position[2])}
            r="2.2"
            fill="#0ea5e9"
            stroke="#0f172a"
            strokeWidth="0.6"
            className="cursor-pointer"
            onClick={() => selectEntity({ type: 'drone', id: d.id })}
          />
        ))}
      </svg>
    </div>
  );
};
