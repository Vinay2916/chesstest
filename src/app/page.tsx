'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Chess } from 'chess.js';

// Use dynamic import to avoid chess.js SSR issues
const Chessboard = dynamic(() => import('@/components/Chessboard'), { ssr: false });
const MoveHistory = dynamic(() => import('@/components/MoveHistory'), { ssr: false });
const EvaluationBar = dynamic(() => import('@/components/EvaluationBar'), { ssr: false });

export default function Home() {
  const [gameState, setGameState] = useState({
    game: new Chess(),
    moveHistory: [] as string[]
  });

  const handleMove = (move: { from: string; to: string }) => {
    try {
      const newGame = new Chess(gameState.game.fen());
      const result = newGame.move(move);
      if (result) {
        setGameState(prevState => ({
          game: newGame,
          moveHistory: [...prevState.moveHistory, result.san]
        }));
      }
    } catch (error) {
      console.error('Invalid move:', error);
    }
  };

  const resetGame = () => {
    setGameState({
      game: new Chess(),
      moveHistory: []
    });
  };

  return (
    <main className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-8">Chess Game</h1>
        <div className="flex flex-col md:flex-row gap-8 justify-center items-start">
          <div className="flex-1 max-w-2xl mx-auto">
            <div className="flex items-start justify-center space-x-1">
              <div className="mt-[42px]">
                <EvaluationBar game={gameState.game} />
              </div>
              <Chessboard game={gameState.game} onMove={handleMove} />
            </div>
            <div className="mt-4 flex justify-center">
              <button
                onClick={resetGame}
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              >
                New Game
              </button>
            </div>
          </div>
          <div className="flex-1 max-w-md">
            <MoveHistory game={gameState.game} moves={gameState.moveHistory} />
          </div>
        </div>
      </div>
    </main>
  );
}