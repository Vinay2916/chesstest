'use client';

import React, { useEffect, useRef } from 'react';
import { Chess } from 'chess.js';

interface MoveHistoryProps {
  game: Chess;
  moves: string[];
}

const MoveHistory: React.FC<MoveHistoryProps> = ({ game, moves }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moves]);

  const renderMove = (move: string, index: number) => {
    const moveNumber = Math.floor(index / 2) + 1;
    const isWhiteMove = index % 2 === 0;
    return (
      <div 
        key={`${moveNumber}-${isWhiteMove ? 'w' : 'b'}`}
        className={`inline-block ${isWhiteMove ? 'mr-4' : ''}`}
      >
        {isWhiteMove && <span className="text-gray-500 mr-2">{moveNumber}.</span>}
        <span className="font-mono">{move}</span>
      </div>
    );
  };

  return (
    <div className="p-4 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Move History</h2>
      <div 
        ref={scrollRef}
        className="max-h-96 overflow-y-auto p-4 bg-gray-50 rounded"
      >
        <div className="flex flex-wrap gap-y-2">
          {moves.map((move, index) => renderMove(move, index))}
        </div>
      </div>
      {moves.length === 0 && (
        <div className="text-gray-500 text-center py-4">
          No moves yet
        </div>
      )}
    </div>
  );
};

export default MoveHistory;