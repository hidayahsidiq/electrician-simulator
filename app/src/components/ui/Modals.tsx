import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { X, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useGame } from '@/store/useGame';
import { formatIDR } from '@/lib/idb';

export function NotificationToast() {
  const { notification } = useGame();
  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          key={notification.ts}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          className={`fixed bottom-28 left-1/2 -translate-x-1/2 panel px-4 py-2 text-sm z-40 ${
            notification.type === 'bad'
              ? 'border-red-500'
              : notification.type === 'good'
                ? 'border-green-500'
                : 'border-yellow-500'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'bad' ? (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            ) : notification.type === 'good' ? (
              <CheckCircle2 className="w-4 h-4 text-green-400" />
            ) : (
              <Info className="w-4 h-4 text-yellow-400" />
            )}
            <span>{notification.text}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function FaultBanner() {
  const { faults, diagnoseFault } = useGame();
  if (faults.length === 0) return null;
  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-32 left-1/2 -translate-x-1/2 panel px-4 py-3 border-2 border-red-600 max-w-xl z-30"
    >
      <div className="font-bold text-red-400 mb-1 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4" /> ELECTRICAL FAULTS DETECTED ({faults.length})
      </div>
      <ul className="text-xs space-y-0.5 mb-2">
        {faults.map(f => (
          <li key={f.id} className="text-red-300 flex items-center gap-2">
            <span>• {f.msg}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-1 text-xs">
        {(['short', 'open', 'ground', 'reversed', 'overload'] as const).map(t => (
          <button
            key={t}
            onClick={() => diagnoseFault(t)}
            className="px-2 py-0.5 rounded border border-red-500/40 hover:bg-red-500/20"
          >
            Diagnose: {t}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export function EducationModal() {
  const { education, setEducation } = useGame();
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setEducation(null); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [setEducation]);
  if (!education) return null;
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEducation(null)}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="panel p-5 max-w-xl w-full border-2 border-accent"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-2xl font-bold text-accent">{education.title}</h3>
          <button className="btn btn-ghost p-1" onClick={() => setEducation(null)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="text-gray-200 whitespace-pre-line text-sm leading-relaxed">{education.body}</div>
        <div className="mt-4 text-xs text-gray-500">Press ESC to close</div>
      </motion.div>
    </div>
  );
}

export function ShopModal({ onClose }: { onClose: () => void }) {
  const { money, buy, notify } = useGame();
  const items = [
    { id: 'lamp', name: 'Lamp 60W', cost: 15000, kind: 'component' as const, componentKind: 'lamp' as const },
    { id: 'led', name: 'LED 10W', cost: 35000, kind: 'component' as const, componentKind: 'led' as const },
    { id: 'outlet', name: 'Outlet 16A', cost: 18000, kind: 'component' as const, componentKind: 'outlet' as const },
    { id: 'switch', name: 'Switch SPST', cost: 12000, kind: 'component' as const, componentKind: 'switch' as const },
    { id: 'branchMcb', name: 'Branch MCB 16A', cost: 45000, kind: 'component' as const, componentKind: 'branchMcb' as const },
    { id: 'rccb', name: 'RCCB 30mA', cost: 120000, kind: 'component' as const, componentKind: 'rccb' as const },
    { id: 'mainMcb', name: 'Main MCB 32A', cost: 85000, kind: 'component' as const, componentKind: 'mainMcb' as const },
    { id: 'meter', name: 'kWh Meter', cost: 250000, kind: 'component' as const, componentKind: 'meter' as const },
    { id: 'nBar', name: 'Neutral Bar', cost: 25000, kind: 'component' as const, componentKind: 'nBar' as const },
    { id: 'gBar', name: 'Ground Bar', cost: 25000, kind: 'component' as const, componentKind: 'gBar' as const },
    { id: 'cable_nym_2x15', name: 'Cable NYM 2×1.5mm (10m)', cost: 35000, kind: 'cable' as const },
    { id: 't_clamp', name: 'Clamp Meter', cost: 250000, kind: 'tool' as const },
    { id: 't_tester', name: 'Neon Tester', cost: 35000, kind: 'tool' as const },
  ];
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="panel p-5 max-w-2xl w-full" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold text-accent">🛒 ELECTRICAL SUPPLY SHOP</h3>
          <button className="btn" onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="text-sm text-gray-400 mb-3">Balance: <b className="text-accent">{formatIDR(money)}</b></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto scrollbar">
          {items.map(it => (
            <div key={it.id} className="border border-gray-700 rounded p-2 flex justify-between items-center">
              <div>
                <div className="text-sm font-bold">{it.name}</div>
                <div className="text-xs text-gray-400">{formatIDR(it.cost)}</div>
              </div>
              <button
                className="btn btn-primary text-xs"
                onClick={() => buy(it.id, it.name, it.cost, it.kind, (it as { componentKind?: typeof it.componentKind }).componentKind)}
              >
                Buy
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
