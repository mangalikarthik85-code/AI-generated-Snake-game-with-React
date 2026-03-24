import React, { useEffect, useRef, useState, useCallback } from 'react';

const GRID_SIZE = 20;
const CANVAS_SIZE = 400;
const INITIAL_SPEED = 120;

type Point = { x: number; y: number };

export default function SnakeGame({ onScoreUpdate }: { onScoreUpdate: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)),
        y: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && gameOver) {
        resetGame();
        return;
      }

      if (e.key === ' ' && !gameOver) {
        setIsPaused(p => !p);
        return;
      }

      if (isPaused || gameOver) return;

      setDirection(prevDir => {
        switch (e.key) {
          case 'ArrowUp': return prevDir.y === 1 ? prevDir : { x: 0, y: -1 };
          case 'ArrowDown': return prevDir.y === -1 ? prevDir : { x: 0, y: 1 };
          case 'ArrowLeft': return prevDir.x === 1 ? prevDir : { x: -1, y: 0 };
          case 'ArrowRight': return prevDir.x === -1 ? prevDir : { x: 1, y: 0 };
          default: return prevDir;
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        if (newHead.x < 0 || newHead.x >= CANVAS_SIZE / GRID_SIZE || newHead.y < 0 || newHead.y >= CANVAS_SIZE / GRID_SIZE) {
          setGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 1;
            onScoreUpdate(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const speed = Math.max(40, INITIAL_SPEED - Math.floor(score / 5) * 10);
    const intervalId = setInterval(moveSnake, speed);
    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPaused, score, generateFood, onScoreUpdate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid
    ctx.strokeStyle = '#003333';
    ctx.lineWidth = 1;
    for (let i = 0; i < CANVAS_SIZE; i += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, CANVAS_SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(CANVAS_SIZE, i); ctx.stroke();
    }

    // Draw food (Magenta)
    ctx.fillStyle = '#f0f';
    ctx.fillRect(food.x * GRID_SIZE, food.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    
    // Glitch artifact on food
    if (Math.random() > 0.8) {
      ctx.fillStyle = '#0ff';
      ctx.fillRect(food.x * GRID_SIZE + 2, food.y * GRID_SIZE - 2, GRID_SIZE, GRID_SIZE);
    }

    // Draw snake (Cyan)
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#fff' : '#0ff';
      ctx.fillRect(segment.x * GRID_SIZE, segment.y * GRID_SIZE, GRID_SIZE - 1, GRID_SIZE - 1);
      
      // Glitch artifact on snake body
      if (Math.random() > 0.95) {
         ctx.fillStyle = '#f0f';
         ctx.fillRect(segment.x * GRID_SIZE - 2, segment.y * GRID_SIZE, GRID_SIZE - 1, GRID_SIZE - 1);
      }
    });

  }, [snake, food]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 0, y: -1 });
    setFood(generateFood([{ x: 10, y: 10 }]));
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
    onScoreUpdate(0);
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      <div className="mb-4 flex w-full max-w-[400px] justify-between text-[#0ff] font-pixel text-sm md:text-base uppercase">
        <span>DATA:{score}</span>
        {isPaused && !gameOver && <span className="text-[#f0f] animate-pulse">HALTED</span>}
      </div>
      
      <div className="relative border-4 border-[#0ff] bg-black">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="block w-full max-w-[400px] aspect-square"
        />
        
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 border-4 border-[#f0f] z-20">
            <h2 className="text-2xl md:text-3xl font-pixel text-[#f0f] mb-4 text-center glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</h2>
            <p className="text-[#0ff] mb-8 font-sys text-3xl">YIELD: {score}</p>
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-black border-4 border-[#0ff] text-[#0ff] font-pixel text-sm uppercase hover:bg-[#0ff] hover:text-black transition-none shadow-[4px_4px_0px_#f0f] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
            >
              [ REBOOT ]
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-6 text-[#f0f] font-sys text-2xl text-center uppercase">
        <p>INPUT: ARROWS // INTERRUPT: SPACE</p>
      </div>
    </div>
  );
}
