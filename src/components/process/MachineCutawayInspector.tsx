import React from 'react';
import { Eye, Info, Play, Square } from 'lucide-react';
import { ProcessingAndWasteState, ProcessingStationState } from '../../types';
import { GlassCard } from '../ui/GlassCard';
import { StatusBadge } from '../ui/StatusBadge';

interface MachineCutawayInspectorProps {
  station: ProcessingStationState;
  processing: ProcessingAndWasteState;
  onStartMachine: (id: ProcessingStationState['id']) => void;
  onStopMachine: (id: ProcessingStationState['id']) => void;
  onInspectIn3D: (id: ProcessingStationState['id']) => void;
}

const CutawayDiagramSVG: React.FC<{
  station: ProcessingStationState;
  progressPct: number;
  running: boolean;
}> = ({ station, progressPct, running }) => {
  const p = running ? (progressPct % 100) / 100 : 0.45;
  const id = station.id;

  return (
    <svg
      viewBox="0 0 380 148"
      className="h-40 w-full rounded-lg border border-slate-700 bg-slate-900"
    >
      <defs>
        <marker id="arrowGreen" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#34d399" />
        </marker>
        <marker id="arrowAmber" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#f59e0b" />
        </marker>
      </defs>

      {/* Station Header Strip */}
      <text x="12" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">
        CUTAWAY VIEW · MACHINE 0{station.stationNumber}: {station.machineTitle.toUpperCase()}
      </text>
      <circle cx="358" cy="13" r="4.5" fill={running ? '#10b981' : '#f59e0b'} />
      <text x="348" y="16" textAnchor="end" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace">
        {station.operationalState.toUpperCase()}
      </text>

      {/* 1. Cotton Feeding Hopper */}
      {id === 'hopper' && (
        <g>
          <polygon points="85,30 195,30 165,92 115,92" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          {/* Raw cotton clusters with brown seeds + leaves inside hopper */}
          <circle cx="122" cy="48" r="10" fill="#f3efe6" />
          <circle cx="142" cy="45" r="11" fill="#f3efe6" />
          <circle cx="158" cy="50" r="9.5" fill="#f3efe6" />
          <circle cx="132" cy="64" r="10" fill="#f3efe6" />
          <circle cx="149" cy="66" r="9" fill="#f3efe6" />
          {/* Seeds & dry leaves inside raw clumps */}
          <circle cx="124" cy="47" r="2.2" fill="#5c3d24" />
          <circle cx="146" cy="46" r="2.2" fill="#5c3d24" />
          <rect x="135" y="56" width="8" height="3" fill="#854d0e" />
          {/* Falling raw cluster onto feeder conveyor */}
          <circle cx={140 + p * 80} cy={96 + (p < 0.3 ? p * 60 : 20)} r="7.5" fill="#f3efe6" />
          <circle cx={142 + p * 80} cy={96 + (p < 0.3 ? p * 60 : 20)} r="1.8" fill="#5c3d24" />
          <rect x="105" y="122" width="225" height="9" rx="3" fill="#475569" />
          <line x1="255" y1="110" x2="320" y2="110" stroke="#34d399" strokeWidth="2" markerEnd="url(#arrowGreen)" />
          <text x="215" y="48" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace">
            RAW SEED COTTON + DEBRIS
          </text>
          <text x="215" y="64" fill="#fbbf24" fontSize="8" fontFamily="monospace">
            Visible seeds, leaves &amp; stems
          </text>
          <text x="215" y="80" fill="#34d399" fontSize="8" fontFamily="monospace">
            Discharge → Pre-Cleaner ({station.outputKg.toFixed(0)} kg)
          </text>
        </g>
      )}

      {/* 2. Pre-Cleaner */}
      {id === 'pre_cleaner' && (
        <g>
          <rect x="65" y="28" width="165" height="72" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          {/* Spiked Cleaning Cylinders */}
          {[100, 148, 195].map((cx, i) => (
            <g key={i}>
              <circle cx={cx} cy="56" r="15" fill="#475569" stroke="#cbd5e1" strokeDasharray="4 3" />
              <circle cx={cx} cy="56" r="4" fill="#0f172a" />
            </g>
          ))}
          {/* Grid bars */}
          <line x1="80" y1="80" x2="215" y2="80" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="8 4" />
          {/* Moving cotton clusters */}
          <circle cx={50 + p * 185} cy="56" r="7.5" fill="#fafaf9" />
          {/* Falling leaves & stems into Waste Bin */}
          <rect x="115" y="108" width="70" height="28" rx="3" fill="#78350f" stroke="#f59e0b" />
          <circle cx="145" cy={84 + p * 32} r="3" fill="#854d0e" />
          <line x1="158" y1={85 + p * 28} x2="166" y2={90 + p * 28} stroke="#a16207" strokeWidth="2.5" />
          <text x="242" y="48" fill="#34d399" fontSize="8.5" fontFamily="monospace">
            CLEANED COTTON → ({station.outputKg.toFixed(0)} kg)
          </text>
          <text x="200" y="124" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
            WASTE BIN A (-{station.impuritiesRemovedKg.toFixed(0)} kg leaves/stems)
          </text>
        </g>
      )}

      {/* 3. Fine Cotton Cleaner */}
      {id === 'fine_cleaner' && (
        <g>
          <rect x="70" y="28" width="160" height="68" rx="8" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.8" />
          {[118, 178].map((cx, i) => (
            <circle key={i} cx={cx} cy="58" r="17" fill="#334155" stroke="#e2e8f0" strokeDasharray="3 3" />
          ))}
          <line x1="88" y1="82" x2="212" y2="82" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx={48 + p * 205} cy="56" r="7.5" fill="#fafaf9" />
          <rect x="118" y="106" width="66" height="28" rx="3" fill="#92400e" stroke="#fbbf24" />
          <circle cx="150" cy={86 + p * 26} r="2.2" fill="#d97706" />
          <text x="242" y="52" fill="#34d399" fontSize="8.5" fontFamily="monospace">
            PIN-TRASH REMOVED → ({station.outputKg.toFixed(0)} kg)
          </text>
          <text x="195" y="122" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
            FINE DEBRIS (-{station.impuritiesRemovedKg.toFixed(0)} kg dust/flecks)
          </text>
        </g>
      )}

      {/* 4. Cotton Conditioning Unit */}
      {id === 'conditioning' && (
        <g>
          <rect x="65" y="34" width="175" height="78" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          {/* Air Ducts */}
          <rect x="92" y="22" width="32" height="14" fill="#64748b" />
          <rect x="180" y="22" width="32" height="14" fill="#64748b" />
          {/* Airflow waves */}
          <path
            d={`M 108 ${38 + p * 30} Q 150 ${52 + p * 30} 196 ${38 + p * 30}`}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <circle cx={52 + p * 205} cy="92" r="8" fill="#fafaf9" />
          <rect x="255" y="40" width="108" height="44" rx="5" fill="#0f172a" stroke="#38bdf8" />
          <text x="266" y="57" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            SIMULATED MOISTURE
          </text>
          <text x="266" y="75" fill="#38bdf8" fontSize="13" fontWeight="bold" fontFamily="monospace">
            {station.moisturePct}% MC
          </text>
          <text x="255" y="104" fill="#34d399" fontSize="8" fontFamily="monospace">
            Airflow prevents fiber break
          </text>
        </g>
      )}

      {/* 5. Cutaway Cotton Gin */}
      {id === 'gin' && (
        <g>
          <rect x="75" y="30" width="125" height="82" rx="6" fill="#14532d" stroke="#34d399" strokeWidth="2" />
          {/* Rotating Saw Discs */}
          <circle cx="136" cy="70" r="24" fill="#cbd5e1" stroke="#0f172a" strokeDasharray="5 2" />
          <circle cx="136" cy="70" r="6" fill="#0f172a" />
          {/* Ribbed Breast */}
          <line x1="110" y1="45" x2="110" y2="95" stroke="#94a3b8" strokeWidth="4" strokeDasharray="5 3" />
          {/* Incoming seed cotton */}
          <circle cx={38 + p * 50} cy="70" r="8" fill="#fafaf9" />
          {/* Upper Lint Outlet */}
          <line x1="196" y1="48" x2="275" y2="38" stroke="#ffffff" strokeWidth="6" strokeDasharray="7 4" />
          <circle cx={205 + p * 55} cy={46 - p * 6} r="7" fill="#ffffff" />
          <text x="280" y="42" fill="#ffffff" fontSize="9" fontFamily="monospace">
            LINT ({station.outputKg.toFixed(1)} kg)
          </text>
          {/* Lower Cottonseed Channel */}
          <line x1="196" y1="92" x2="275" y2="118" stroke="#b45309" strokeWidth="5" />
          <circle cx={205 + p * 55} cy={95 + p * 18} r="3.8" fill="#5c3d24" stroke="#f59e0b" strokeWidth="1" />
          <text x="280" y="122" fill="#fbbf24" fontSize="9" fontFamily="monospace">
            SEEDS ({(station.cottonSeedsKg ?? 361.9).toFixed(1)} kg)
          </text>
        </g>
      )}

      {/* 6. Lint Cleaner */}
      {id === 'lint_cleaner' && (
        <g>
          <rect x="75" y="30" width="150" height="68" rx="8" fill="#134e4a" stroke="#2dd4bf" strokeWidth="2" />
          <circle cx="150" cy="62" r="21" fill="#f8fafc" stroke="#0f766e" strokeWidth="2" strokeDasharray="6 3" />
          <circle cx={45 + p * 205} cy="56" r="8" fill="#ffffff" />
          <rect x="122" y="106" width="60" height="28" rx="3" fill="#854d0e" stroke="#fbbf24" />
          <text x="238" y="54" fill="#ffffff" fontSize="8.5" fontFamily="monospace">
            PURE WHITE LINT → ({station.outputKg.toFixed(1)} kg)
          </text>
          <text x="192" y="122" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
            MOTES &amp; SHORT FIBER (-{station.impuritiesRemovedKg.toFixed(1)} kg)
          </text>
        </g>
      )}

      {/* 7. Cotton Baling Press */}
      {id === 'baler' && (
        <g>
          <rect x="78" y="26" width="108" height="104" fill="none" stroke="#94a3b8" strokeWidth="3" />
          {/* Hydraulic Cylinder & Ram */}
          <rect x="124" y="26" width="16" height={16 + p * 28} fill="#64748b" />
          <rect x="92" y={42 + p * 28} width="80" height="12" rx="2" fill="#0284c7" />
          {/* Compressed Rectangular Cotton Bale + Straps */}
          <rect x="94" y={92 - (1 - p) * 14} width="76" height={34 + (1 - p) * 14} rx="2" fill="#ffffff" />
          <line x1="114" y1="80" x2="114" y2="128" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="150" y1="80" x2="150" y2="128" stroke="#0f172a" strokeWidth="2.5" />
          <text x="200" y="54" fill="#ffffff" fontSize="9.5" fontFamily="monospace">
            HYDRAULIC COMPRESSION PRESS
          </text>
          <text x="200" y="74" fill="#34d399" fontSize="8.5" fontFamily="monospace">
            Batch: {station.activeBatchId}
          </text>
          <text x="200" y="92" fill="#38bdf8" fontSize="8.5" fontFamily="monospace">
            Strapped Rectangular Bale Ready
          </text>
        </g>
      )}

      {/* 8. Cotton Bale Storage Area */}
      {id === 'storage' && (
        <g>
          <rect x="70" y="34" width="165" height="96" rx="4" fill="#1e293b" stroke="#16a34a" strokeWidth="2" />
          <line x1="72" y1="82" x2="232" y2="82" stroke="#64748b" strokeWidth="3" />
          {/* Bales on two rack tiers */}
          {[82, 128, 174].map((bx, i) => (
            <g key={i}>
              <rect x={bx} y="92" width="38" height="30" rx="2" fill="#ffffff" />
              <rect x={bx + 10} y="102" width="18" height="8" fill="#059669" />
            </g>
          ))}
          {[96, 152].map((bx, i) => (
            <g key={`top-${i}`}>
              <rect x={bx} y="46" width="38" height="30" rx="2" fill="#ffffff" />
              <rect x={bx + 10} y="56" width="18" height="8" fill="#059669" />
            </g>
          ))}
          <text x="248" y="54" fill="#34d399" fontSize="9" fontFamily="monospace">
            WAREHOUSE RACKS BAY W-02
          </text>
          <text x="248" y="74" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace">
            Batch: {station.activeBatchId}
          </text>
          <text x="248" y="92" fill="#38bdf8" fontSize="8.5" fontFamily="monospace">
            Moisture: {station.moisturePct}% MC · 21.2°C
          </text>
        </g>
      )}
    </svg>
  );
};

export const MachineCutawayInspector: React.FC<MachineCutawayInspectorProps> = ({
  station,
  processing,
  onStartMachine,
  onStopMachine,
  onInspectIn3D,
}) => {
  const isRunning =
    processing.processingStatus === 'running' || station.operationalState === 'running';

  return (
    <GlassCard className="p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-emerald-700 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
              STAGE {station.stationNumber} OF 8
            </span>
            <h3 className="text-sm font-bold text-slate-900">{station.machineTitle}</h3>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-600">{station.name}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge
            label={
              processing.processingStatus === 'running'
                ? 'LINE RUNNING'
                : station.operationalState.toUpperCase()
            }
            tone={isRunning ? 'emerald' : 'amber'}
            pulse={isRunning}
          />
          {!isRunning ? (
            <button
              type="button"
              onClick={() => onStartMachine(station.id)}
              className="flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
            >
              <Play className="h-3 w-3" /> Start Machine
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStopMachine(station.id)}
              className="flex items-center gap-1 rounded-lg border border-rose-600 bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
            >
              <Square className="h-3 w-3" /> Stop Machine
            </button>
          )}
          <button
            type="button"
            onClick={() => onInspectIn3D(station.id)}
            className="flex items-center gap-1 rounded-lg border border-sky-700 bg-sky-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-800"
          >
            <Eye className="h-3 w-3" /> Inspect in 3D
          </button>
        </div>
      </div>

      {/* Enlarged Cutaway Machine Inspection View */}
      <div className="mt-2.5">
        <CutawayDiagramSVG
          station={station}
          progressPct={processing.stageProgressPct}
          running={isRunning}
        />
      </div>

      {/* Explanation & Mechanism Summary */}
      <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
        <p className="font-medium text-slate-900">{station.explanation}</p>
        <p className="mt-1 font-mono text-[10px] text-emerald-800">
          Internal Mechanism: {station.cutawaySummary}
        </p>
      </div>

      {/* Live Machine & Line Information Panel */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5 font-mono text-[11px]">
        <div className="rounded-lg border border-slate-200 bg-white p-2">
          <div className="text-[10px] text-slate-500">Input Cotton</div>
          <div className="font-bold text-slate-900">{station.inputKg.toFixed(1)} kg</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2">
          <div className="text-[10px] text-slate-500">Output Cotton</div>
          <div className="font-bold text-emerald-700">{station.outputKg.toFixed(1)} kg</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2">
          <div className="text-[10px] text-slate-500">Impurities Removed</div>
          <div className="font-bold text-amber-700">{station.impuritiesRemovedKg.toFixed(1)} kg</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2">
          <div className="text-[10px] text-slate-500">Cottonseed Qty</div>
          <div className="font-bold text-amber-800">{processing.seedsRecoveredKg.toFixed(1)} kg</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2">
          <div className="text-[10px] text-slate-500">Moisture Reading</div>
          <div className="font-bold text-sky-700">{station.moisturePct}% MC</div>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 font-mono text-[11px]">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
          <span className="text-slate-500">Line Status: </span>
          <span className="font-bold text-slate-900 uppercase">{processing.processingStatus}</span>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
          <span className="text-slate-500">Finished Bale Wt: </span>
          <span className="font-bold text-emerald-800">{processing.finishedBaleWeightKg.toFixed(1)} kg</span>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
          <span className="text-slate-500">Batch ID: </span>
          <span className="font-bold text-emerald-800">{station.activeBatchId}</span>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500">
        <Info className="h-3 w-3 text-sky-700" />
        <span>
          Simulated educational digital-twin data · No live industrial PLC or moisture meter connected.
        </span>
      </div>
    </GlassCard>
  );
};
