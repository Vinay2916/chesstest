import React, { useState, useEffect, useMemo } from 'react';
import { Chess, Square } from 'chess.js';

type BoardTheme = {
  name: string;
  light: string;
  dark: string;
};

const boardThemes: BoardTheme[] = [
  { 
    name: 'Classic',
    light: 'bg-gray-200',
    dark: 'bg-gray-400'
  },
  { 
    name: 'Tournament',
    light: 'bg-[#ebecd0]',
    dark: 'bg-[#779556]'
  },
  { 
    name: 'Marine',
    light: 'bg-sky-200',
    dark: 'bg-sky-600'
  },
  { 
    name: 'Forest',
    light: 'bg-emerald-200',
    dark: 'bg-emerald-700'
  },
  { 
    name: 'Desert',
    light: 'bg-amber-100',
    dark: 'bg-amber-800'
  },
  { 
    name: 'Royal',
    light: 'bg-purple-200',
    dark: 'bg-purple-700'
  },
  { 
    name: 'Coral',
    light: 'bg-rose-200',
    dark: 'bg-rose-600'
  }
];

interface ChessboardProps {
  game: Chess;
  onMove: (move: { from: string; to: string }) => void;
}

interface SquareControl {
  white: number;
  black: number;
}

const Chessboard: React.FC<ChessboardProps> = ({ game, onMove }) => {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [autoHeatmap, setAutoHeatmap] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<BoardTheme>(boardThemes[0]);
  
  useEffect(() => {
    if (autoHeatmap) {
      setShowHeatmap(true);
    }
  }, [autoHeatmap]);

  const legalMoves = useMemo(() => {
    if (!selectedSquare) return new Set<string>();
    const moves = game.moves({ square: selectedSquare as Square, verbose: true });
    return new Set(moves.map(move => move.to));
  }, [selectedSquare, game]);

  const squareControl = useMemo(() => {
    const control: { [key: string]: SquareControl } = {};
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['1', '2', '3', '4', '5', '6', '7', '8'];
    
    // Initialize control counts
    for (const file of files) {
      for (const rank of ranks) {
        control[file + rank] = { white: 0, black: 0 };
      }
    }

    // Calculate control for each piece
    for (const file of files) {
      for (const rank of ranks) {
        const square = file + rank as Square;
        const piece = game.get(square);
        if (piece) {
          // Get all possible moves and attacks for this piece
          const moves = game.moves({ square, verbose: true });
          moves.forEach(move => {
            if (selectedSquare && square !== selectedSquare) return;
            // Add control value for each move/attack
            control[move.to][piece.color === 'w' ? 'white' : 'black']++;
          });

          // Add control for squares attacked by pawns
          if (piece.type === 'p') {
            const row = parseInt(rank);
            const col = file.charCodeAt(0) - 'a'.charCodeAt(0);
            if (piece.color === 'w') {
              // White pawn attacks
              if (col > 0) control[`${String.fromCharCode(file.charCodeAt(0) - 1)}${row + 1}`].white++;
              if (col < 7) control[`${String.fromCharCode(file.charCodeAt(0) + 1)}${row + 1}`].white++;
            } else {
              // Black pawn attacks
              if (col > 0) control[`${String.fromCharCode(file.charCodeAt(0) - 1)}${row - 1}`].black++;
              if (col < 7) control[`${String.fromCharCode(file.charCodeAt(0) + 1)}${row - 1}`].black++;
            }
          }
        }
      }
    }

    return control;
  }, [game, selectedSquare]);

  const handleSquareClick = (square: string) => {
    if (!selectedSquare) {
      // First click - select the piece
      const piece = game.get(square as Square);
      if (piece && piece.color === (game.turn() === 'w' ? 'w' : 'b')) {
        setSelectedSquare(square);
      }
    } else {
      // Second click - attempt to move
      try {
        const move = {
          from: selectedSquare,
          to: square,
        };
        onMove(move);
        if (autoHeatmap) {
          setShowHeatmap(true);
        }
      } catch (error) {
        console.error('Invalid move:', error);
      }
      setSelectedSquare(null);
    }
  };

  const renderSquare = (square: string) => {
    const piece = game.get(square as Square);
    const [file, rank] = square.split('');
    const isLight = (parseInt(rank) + (file.charCodeAt(0) - 'a'.charCodeAt(0))) % 2 === 0;
    const isSelected = square === selectedSquare;
    const isLegalMove = legalMoves.has(square);

    const getPieceSymbol = (piece: any) => {
      if (!piece) return '';
      const symbols: { [key: string]: string } = {
        'p': piece.color === 'w' ? '♙' : '♟',
        'n': piece.color === 'w' ? '♘' : '♞',
        'b': piece.color === 'w' ? '♗' : '♝',
        'r': piece.color === 'w' ? '♖' : '♜',
        'q': piece.color === 'w' ? '♕' : '♛',
        'k': piece.color === 'w' ? '♔' : '♚',
      };
      return symbols[piece.type] || '';
    };

    return (
      <div
        key={square}
        className={`w-12 h-12 flex items-center justify-center text-4xl cursor-pointer relative
          ${isLight ? currentTheme.light : currentTheme.dark}
          ${isSelected ? 'bg-yellow-200' : ''}
          ${isLegalMove ? 'hover:bg-green-200' : ''}`}
        onClick={() => handleSquareClick(square)}
        onContextMenu={(e) => {
          e.preventDefault();
          if (!autoHeatmap) {
            setShowHeatmap(!showHeatmap);
          }
        }}
      >
        <div className="absolute inset-0" style={{
          backgroundColor: showHeatmap ? (() => {
            const control = squareControl[square];
            if (control.white > 0 && control.black > 0) {
              // Contested square - yellow with opacity based on total control
              return `rgba(255, 215, 0, ${Math.min(0.7, (control.white + control.black) * 0.15)})`;
            } else if (control.white > 0) {
              // White control - blue with opacity based on control level
              return `rgba(0, 0, 255, ${Math.min(0.5, control.white * 0.15)})`;
            } else if (control.black > 0) {
              // Black control - red with opacity based on control level
              return `rgba(255, 0, 0, ${Math.min(0.5, control.black * 0.15)})`;
            }
            return 'transparent';
          })() : 'transparent'
        }} />
        {piece && getPieceSymbol(piece)}
        {isLegalMove && !piece && (
          <div className="absolute w-4 h-4 rounded-full bg-green-500/40" />
        )}
        {isLegalMove && piece && (
          <div className="absolute inset-0 ring-4 ring-green-500/40 rounded-sm" />
        )}
      </div>
    );
  };

  const renderBoard = () => {
    const squares = [];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

    for (const rank of ranks) {
      for (const file of files) {
        squares.push(renderSquare(file + rank));
      }
    }

    return (
      <div className="grid grid-cols-8 border border-gray-600">
        {squares}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex justify-center mb-4">
        <select
          className="px-3 py-1 border rounded-md text-sm bg-white shadow-sm hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          value={currentTheme.name}
          onChange={(e) => {
            const newTheme = boardThemes.find(t => t.name === e.target.value);
            if (newTheme) setCurrentTheme(newTheme);
          }}
        >
          {boardThemes.map(theme => (
            <option key={theme.name} value={theme.name}>
              {theme.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex justify-center">
        {renderBoard()}
      </div>
      <div className="mt-4 text-sm text-gray-600">
        {!autoHeatmap && "Right-click anywhere on the board to toggle heatmap"}
      </div>
      <div className="mt-2 flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500/50" /> White control
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500/50" /> Black control
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-500/50" /> Contested
        </div>
      </div>
      <div className="mt-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={autoHeatmap}
            onChange={e => setAutoHeatmap(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-600"
          />
          <span className="text-sm text-gray-700">Auto-show heatmap after moves</span>
        </label>
      </div>
    </div>
  );
};

export default Chessboard;