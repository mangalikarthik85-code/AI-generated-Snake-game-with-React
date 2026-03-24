import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 1, title: 'SEQ_01.WAV', artist: 'UNKNOWN_ENTITY', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'CORRUPT_DATA.MP3', artist: 'SYS_ADMIN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'VOID_NOISE.FLAC', artist: 'NULL_PTR', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Playback failed:", e));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration > 0) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnded = () => nextTrack();

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setProgress(value);
    if (audioRef.current) {
      audioRef.current.currentTime = (value / 100) * audioRef.current.duration;
    }
  };

  return (
    <div className="w-full max-w-md bg-black border-4 border-[#f0f] p-6 relative overflow-hidden font-sys">
      {/* Glitchy scanner line inside player */}
      <div className="absolute top-0 left-0 w-full h-1 bg-[#0ff] opacity-50 animate-pulse"></div>
      
      <h2 className="text-[#0ff] font-pixel text-sm mb-6 border-b-4 border-[#0ff] pb-2 uppercase">AUDIO.SUBSYSTEM</h2>

      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnded}
      />

      <div className="mb-8 border-l-4 border-[#f0f] pl-4">
        <h3 className="text-[#f0f] font-pixel text-xs md:text-sm truncate mb-3">
          FILE: {currentTrack.title}
        </h3>
        <p className="text-[#0ff] text-2xl truncate uppercase">
          SRC: {currentTrack.artist}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-[#f0f] text-xl mb-2">
          <span>BUFFER</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={progress || 0}
          onChange={handleSeek}
          className="w-full h-6 bg-black border-4 border-[#0ff] appearance-none cursor-pointer rounded-none"
          style={{
            background: `linear-gradient(to right, #f0f ${progress}%, #000 ${progress}%)`
          }}
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between border-4 border-[#0ff] p-3 bg-[#001111]">
          <button
            onClick={prevTrack}
            className="text-[#0ff] hover:text-black hover:bg-[#0ff] px-3 py-2 font-pixel text-xs transition-none"
          >
            [PREV]
          </button>
          
          <button
            onClick={togglePlay}
            className="text-[#f0f] hover:text-black hover:bg-[#f0f] px-6 py-2 font-pixel text-sm transition-none shadow-[4px_4px_0px_#0ff] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
          >
            {isPlaying ? '[HALT]' : '[EXEC]'}
          </button>
          
          <button
            onClick={nextTrack}
            className="text-[#0ff] hover:text-black hover:bg-[#0ff] px-3 py-2 font-pixel text-xs transition-none"
          >
            [NEXT]
          </button>
        </div>

        <div className="flex items-center gap-4 border-4 border-[#f0f] p-3 bg-[#110011]">
          <span className="text-[#f0f] font-pixel text-xs">VOL</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="flex-1 h-4 bg-black border-2 border-[#f0f] appearance-none cursor-pointer rounded-none"
            style={{
              background: `linear-gradient(to right, #0ff ${volume * 100}%, #000 ${volume * 100}%)`
            }}
          />
        </div>
      </div>
    </div>
  );
}
