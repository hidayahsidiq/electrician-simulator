import { useEffect } from 'react';
import { useGame } from '@/store/useGame';
import { MainMenu } from '@/screens/MainMenu';
import { LevelSelect } from '@/screens/LevelSelect';
import { CareerBoard } from '@/screens/CareerBoard';
import { Credits } from '@/screens/Credits';
import { Game } from '@/components/Game';

export default function App() {
  const screen = useGame(s => s.screen);
  const loadFromStorage = useGame(s => s.loadFromStorage);
  const saveToStorage = useGame(s => s.saveToStorage);

  // Auto-load on first mount
  useEffect(() => { void loadFromStorage(); }, [loadFromStorage]);

  // Auto-save every 15s when in game
  useEffect(() => {
    const id = setInterval(() => {
      if (useGame.getState().screen === 'game') void saveToStorage();
    }, 15000);
    return () => clearInterval(id);
  }, [saveToStorage]);

  return (
    <div className="w-full h-full">
      {screen === 'menu' && <MainMenu />}
      {screen === 'levelSelect' && <LevelSelect />}
      {screen === 'career' && <CareerBoard />}
      {screen === 'credits' && <Credits />}
      {screen === 'game' && <Game />}
    </div>
  );
}
