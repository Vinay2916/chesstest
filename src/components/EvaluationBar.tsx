import React, { useEffect, useState, useRef } from 'react';
import { Chess } from 'chess.js';

interface EvaluationBarProps {
  game: Chess;
  depth?: number;
}

const EvaluationBar: React.FC<EvaluationBarProps> = ({ game, depth = 15 }) => {
  const [evaluation, setEvaluation] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      workerRef.current = new Worker('/stockfish.worker.js');
      
      workerRef.current.onmessage = (e) => {
        const message = e.data;
        
        if (message.includes('bestmove')) {
          setLoading(false);
        }
        
        if (message.includes('score cp')) {
          const match = message.match(/score cp (-?\d+)/);
          if (match) {
            const score = parseInt(match[1]) / 100; // Convert centipawns to pawns
            setEvaluation(score);
          }
        }

        if (message.includes('score mate')) {
          const match = message.match(/score mate (-?\d+)/);
          if (match) {
            const moves = parseInt(match[1]);
            setEvaluation(moves > 0 ? 100 : -100); // Use ±100 to represent mate
          }
        }
      };

      // Initialize engine
      workerRef.current.postMessage('uci');
      workerRef.current.postMessage('isready');
      workerRef.current.postMessage('ucinewgame');
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  useEffect(() => {
    if (workerRef.current) {
      setLoading(true);
      workerRef.current.postMessage('position fen ' + game.fen());
      workerRef.current.postMessage('go depth ' + depth);
    }
  }, [game.fen(), depth]);

  const getEvaluationHeight = () => {
    // Convert evaluation to a percentage (50% is equal)
    // Reversed the calculation so white (positive) is on top
    const percentage = (50 - (Math.tanh(evaluation / 3) * 50));
    return `${percentage}%`;
  };

  const getEvaluationText = () => {
    return evaluation > 0 ? '+' + evaluation.toFixed(1) : evaluation.toFixed(1);
  };

  return (
    <div className="flex flex-col items-center mr-4">
      <div className="h-[384px] w-4 bg-black relative overflow-hidden rounded border border-gray-300">
        <div
          className="absolute bottom-0 w-full bg-white transition-all duration-300 ease-out"
          style={{ height: getEvaluationHeight() }}
        />
      </div>
      <div className="mt-2 text-sm font-mono">
        {getEvaluationText()}
      </div>
    </div>
  );
};

export default EvaluationBar;