import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [highScore, setHighScore] = useState(0);

  const handleScoreUpdate = (score: number) => {
    if (score > highScore) {
      setHighScore(score);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#0ff] font-sys overflow-x-hidden selection:bg-[#f0f] selection:text-black">
      {/* Glitch Overlay Elements */}
      <div className="static-noise"></div>
      <div className="crt-line"></div>

      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex flex-col items-center justify-between screen-tear">
        
        {/* Header */}
        <header className="w-full text-center mb-8 border-b-4 border-[#f0f] pb-4">
          <h1 
            className="text-4xl md:text-6xl font-pixel text-[#0ff] glitch-text uppercase tracking-tighter"
            data-text="SYS.SNAKE_OS"
          >
            SYS.SNAKE_OS
          </h1>
          <p className="mt-4 text-[#f0f] font-sys text-2xl md:text-3xl uppercase tracking-widest">
            [ MAX_DATA_YIELD: {highScore} ]
          </p>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 w-full flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24">
          
          {/* Game Section */}
          <div className="flex-1 flex justify-center w-full max-w-2xl border-4 border-[#0ff] p-2 bg-[#001111] shadow-[8px_8px_0px_#f0f]">
            <SnakeGame onScoreUpdate={handleScoreUpdate} />
          </div>

          {/* Music Player Section */}
          <div className="w-full lg:w-auto flex justify-center lg:justify-end border-4 border-[#f0f] p-2 bg-[#110011] shadow-[-8px_8px_0px_#0ff]">
            <MusicPlayer />
          </div>

        </main>

        {/* Footer */}
        <footer className="w-full text-center mt-12 text-[#0ff] font-sys text-xl uppercase tracking-widest border-t-4 border-[#0ff] pt-4">
          <p className="animate-pulse">STATUS: ONLINE // UPLINK: ESTABLISHED // {new Date().getFullYear()}</p>
        </footer>
      </div>
    </div>
  );
}
