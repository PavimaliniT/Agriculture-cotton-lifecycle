import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { useEnvirobotStore } from '../../store/useEnvirobotStore';

export const NotificationToast: React.FC = () => {
  const notifications = useEnvirobotStore((s) => s.notifications);
  const dismissNotification = useEnvirobotStore((s) => s.dismissNotification);

  if (notifications.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
      {notifications.map((n) => (
        <div
          key={n.id}
          className="pointer-events-auto flex items-start justify-between gap-2 rounded-xl border border-emerald-200 bg-white/95 p-3 text-xs text-slate-800 shadow-lg backdrop-blur-md"
        >
          <div className="flex items-start gap-2">
            {n.tone === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            )}
            <div>
              <div className="font-semibold text-slate-900">{n.title}</div>
              {n.detail && <div className="mt-0.5 text-[11px] text-slate-600">{n.detail}</div>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => dismissNotification(n.id)}
            className="text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
