import React, { useState, useEffect, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import InventoryBar from './components/InventoryBar';
import { BlockType, GameState } from './types';
import { BG_MUSIC_URL } from './constants';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    isPlaying: false,
    seed: Math.random() * 10000,
  });
  const [selectedBlock, setSelectedBlock] = useState<BlockType>(BlockType.DIRT);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize Audio
    audioRef.current = new Audio(BG_MUSIC_URL);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.5;

    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const startGame = () => {
    setGameState(prev => ({ ...prev, isPlaying: true }));
    // Attempt to play music (might require user interaction first, which this click provides)
    audioRef.current?.play().catch(e => console.log("Audio play blocked", e));
  };

  const regenerateWorld = () => {
     setGameState(prev => ({ ...prev, seed: Math.random() * 10000 }));
  };

  if (!gameState.isPlaying) {
    return (
      <div className="relative w-screen h-screen bg-gray-900 flex flex-col items-center justify-center text-white overflow-hidden">
        {/* Animated Background Placeholder - Moving Clouds or simple CSS pattern */}
        <div className="absolute inset-0 opacity-20 bg-[url('https://tse1.explicit.bing.net/th/id/OIP.14FMSaz1Vq4yViq90LYm-AHaHa?rs=1&pid=ImgDetMain&o=7&rm=3')] bg-repeat" style={{ imageRendering: 'pixelated', backgroundSize: '64px' }}></div>
        
        <div className="z-10 flex flex-col items-center gap-8 bg-black/60 p-12 rounded-xl border-4 border-white shadow-2xl backdrop-blur-sm">
          <h1 className="text-4xl md:text-6xl text-yellow-400 drop-shadow-[4px_4px_0_rgba(0,0,0,1)] text-center tracking-tighter">
            2DCraft
            <span className="block text-xl text-white mt-2">SNES Edition</span>
          </h1>
          
          <div className="flex flex-col gap-4 w-full max-w-xs">
            <button 
              onClick={startGame}
              className="px-8 py-4 bg-green-600 hover:bg-green-500 border-b-4 border-green-800 active:border-b-0 active:translate-y-1 transition-all text-xl shadow-lg"
            >
              PLAY GAME
            </button>
            <button 
              onClick={regenerateWorld}
              className="px-8 py-3 bg-gray-600 hover:bg-gray-500 border-b-4 border-gray-800 active:border-b-0 active:translate-y-1 transition-all text-sm"
            >
              NEW SEED
            </button>
          </div>

          <div className="text-xs text-gray-400 mt-8 text-center max-w-md leading-relaxed">
            <p>Controls:</p>
            <p>WASD / Arrows to Move & Jump</p>
            <p>Left Click to Break • Right Click to Place</p>
          </div>
        </div>
        
        <div className="absolute bottom-4 text-[10px] text-gray-600">
          Powered by React & Tailwind
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <GameCanvas seed={gameState.seed} selectedBlock={selectedBlock} />
      
      {/* HUD Layer */}
      <div className="absolute top-4 left-4 text-white text-xs drop-shadow-md pointer-events-none">
        <p>2DCraft Alpha 1.0</p>
        <p>Seed: {Math.floor(gameState.seed)}</p>
      </div>

      <InventoryBar selectedBlock={selectedBlock} onSelect={setSelectedBlock} />
      
      <button 
        onClick={() => setGameState(prev => ({...prev, isPlaying: false}))}
        className="absolute top-4 right-4 bg-red-600/80 hover:bg-red-500 text-white px-3 py-1 text-xs border-2 border-white rounded"
      >
        MENU
      </button>
    </div>
  );
}