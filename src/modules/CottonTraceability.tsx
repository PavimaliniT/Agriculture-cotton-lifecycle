import React, { useState } from 'react';
import { CheckCircle2, Download, Eye, QrCode } from 'lucide-react';
import { useEnvirobotStore } from '../store/useEnvirobotStore';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

export const CottonTraceability: React.FC = () => {
  const lots = useEnvirobotStore((s) => s.traceabilityLots);
  const collectionHub = useEnvirobotStore((s) => s.collectionHub);
  const selectEntity = useEnvirobotStore((s) => s.selectEntity);
  const [selectedLotId, setSelectedLotId] = useState(lots[0]?.lotId ?? '');

  const activeLot = lots.find((l) => l.lotId === selectedLotId) ?? lots[0];

  const handleExportLot = () => {
    if (!activeLot) return;
    const blob = new Blob([JSON.stringify(activeLot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeLot.lotId.toLowerCase()}-passport.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Cotton Collection & Traceability"
        subtitle="Plot-to-bale digital passport, fiber optical grading & chain of custody"
        icon={<QrCode className="h-4 w-4" />}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleExportLot}
              className="flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] text-emerald-200 hover:bg-emerald-500/25"
            >
              <Download className="h-3.5 w-3.5" /> Quality Report
            </button>
            <button
              type="button"
              onClick={() => selectEntity({ type: 'collection_hub', id: collectionHub.id })}
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] text-slate-200 hover:border-emerald-400"
            >
              <Eye className="h-3.5 w-3.5 text-emerald-400" /> Focus Hub
            </button>
          </div>
        }
      />

      {/* Bale Lot Selector */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {lots.map((lot) => (
          <GlassCard
            key={lot.lotId}
            active={lot.lotId === activeLot?.lotId}
            onClick={() => setSelectedLotId(lot.lotId)}
            className="p-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-100">{lot.baleCode}</span>
              <StatusBadge
                label={lot.qualityGrade.replace('Premium ', '')}
                tone="emerald"
              />
            </div>
            <div className="mt-1 font-mono text-[10px] text-slate-400">
              {lot.lotId} · Plot {lot.sourcePlotCode}
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[11px]">
              <span className="text-cyan-300">{lot.weightKg} kg</span>
              <span className="text-slate-300">{lot.status}</span>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Digital Passport & Chain of Custody */}
      {activeLot && (
        <GlassCard className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-emerald-300">
                  {activeLot.lotId}
                </span>
                <StatusBadge label={activeLot.status} tone="cyan" />
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Origin: Plot {activeLot.sourcePlotCode} · Harvested by {activeLot.harvestedByRobot} on{' '}
                {activeLot.harvestDate}
              </p>
            </div>
            <button
              type="button"
              onClick={() => selectEntity({ type: 'plot', id: activeLot.sourcePlotId })}
              className="flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/25"
            >
              <Eye className="h-3.5 w-3.5" /> View Origin Plot in 3D
            </button>
          </div>

          {/* Fiber Quality Specs */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-xs sm:grid-cols-4">
            <div className="rounded-lg bg-slate-900/70 p-2.5">
              <div className="text-[10px] text-slate-500">Staple Length</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-100">
                {activeLot.stapleLengthMm} mm
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/70 p-2.5">
              <div className="text-[10px] text-slate-500">Micronaire</div>
              <div className="mt-0.5 text-sm font-semibold text-emerald-300">
                {activeLot.micronaire}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/70 p-2.5">
              <div className="text-[10px] text-slate-500">Strength</div>
              <div className="mt-0.5 text-sm font-semibold text-cyan-300">
                {activeLot.strengthGtex} g/tex
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/70 p-2.5">
              <div className="text-[10px] text-slate-500">Trash Content</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-100">
                {activeLot.trashContentPct}%
              </div>
            </div>
          </div>

          {/* Chain of Custody Timeline */}
          <div className="mt-4">
            <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Verified Chain of Custody
            </h4>
            <div className="space-y-2">
              {activeLot.custodyChain.map((ev, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/50 px-3 py-2 text-xs"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <div>
                      <div className="font-medium text-slate-100">{ev.stage}</div>
                      <div className="text-[11px] text-slate-400">
                        {ev.location} · {ev.operator}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-slate-500">
                    {ev.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
