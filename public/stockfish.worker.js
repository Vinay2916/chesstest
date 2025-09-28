// public/stockfish.worker.js
self.importScripts('https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js');
let stockfish = new Worker(stockfish);

self.onmessage = function(e) {
  stockfish.postMessage(e.data);
};

stockfish.onmessage = function(e) {
  self.postMessage(e.data);
};