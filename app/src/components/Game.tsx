import { useState } from 'react';
import { Scene } from '@/components/scene/Scene';
import { TopBar, JobPanel } from '@/components/ui/TopBar';
import { Measurements } from '@/components/ui/Measurements';
import { ComponentTray, ToolPalette } from '@/components/ui/Inventory';
import { NotificationToast, FaultBanner, EducationModal, ShopModal } from '@/components/ui/Modals';
import { useGame } from '@/store/useGame';
import { useKeyboard } from '@/hooks/useKeyboard';

export function Game() {
  const { rotateLast, deleteLast, setCameraMode, selectComponent, selectedComponent, cameraMode } = useGame();
  const [showShop, setShowShop] = useState(false);

  useKeyboard({
    onR: () => rotateLast(),
    onDelete: () => deleteLast(),
    onTab: () => {
      const modes = ['first', 'third', 'free'] as const;
      const i = modes.indexOf(cameraMode);
      setCameraMode(modes[(i + 1) % 3]);
    },
    onEscape: () => {
      if (selectedComponent) selectComponent(null);
    },
  });

  return (
    <div className="absolute inset-0 w-full h-full">
      <Scene />
      {cameraMode === 'first' && <div className="crosshair" />}
      <TopBar />
      <JobPanel />
      <Measurements />
      <div className="absolute bottom-0 left-0 right-0 p-3 flex gap-2 items-end z-20 pointer-events-auto">
        <ComponentTray onShop={() => setShowShop(true)} />
        <ToolPalette onShop={() => setShowShop(true)} />
      </div>
      <NotificationToast />
      <FaultBanner />
      <EducationModal />
      {showShop && <ShopModal onClose={() => setShowShop(false)} />}
      {selectedComponent && (
        <div className="fixed top-44 left-1/2 -translate-x-1/2 panel px-4 py-2 text-sm z-30 pointer-events-none">
          <span className="text-accent">Placing:</span> {selectedComponent}
          <span className="text-gray-400 ml-2">— click on a wall/floor. Press Esc to cancel.</span>
        </div>
      )}
    </div>
  );
}
