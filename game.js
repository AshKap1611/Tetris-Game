import { COLS, ROWS, SCORE_PER_LINE } from './constants.js';
import { getMatrix, randomType, PIECES } from './pieces.js';

export function createEmptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

export function createGame() {
  return {
    board: createEmptyBoard(),
    piece: null,
    score: 0,
    gameOver: false,
    playing: false,
  };
}

function isValidPosition(board, type, rotation, row, col) {
  const matrix = getMatrix(type, rotation);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!matrix[r][c]) continue;
      const boardRow = row + r;
      const boardCol = col + c;
      if (boardCol < 0 || boardCol >= COLS || boardRow >= ROWS) {
        return false;
      }
      if (boardRow >= 0 && board[boardRow][boardCol]) {
        return false;
      }
    }
  }
  return true;
}

export function spawnPiece(game) {
  const type = randomType();
  const piece = {
    type,
    rotation: 0,
    row: 0,
    col: PIECES[type].spawnCol,
  };
  if (!isValidPosition(game.board, piece.type, piece.rotation, piece.row, piece.col)) {
    game.gameOver = true;
    game.piece = null;
    return false;
  }
  game.piece = piece;
  return true;
}

function clearLines(board) {
  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every((cell) => cell !== 0)) {
      board.splice(r, 1);
      board.unshift(Array(COLS).fill(0));
      cleared++;
      r++;
    }
  }
  return cleared;
}

function lockPiece(game) {
  const { piece, board } = game;
  const matrix = getMatrix(piece.type, piece.rotation);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!matrix[r][c]) continue;
      const boardRow = piece.row + r;
      const boardCol = piece.col + c;
      if (boardRow >= 0) {
        board[boardRow][boardCol] = piece.type;
      }
    }
  }
  const lines = clearLines(board);
  game.score += lines * SCORE_PER_LINE;
  spawnPiece(game);
}

export function move(game, dx, dy) {
  if (!game.piece || game.gameOver) return false;
  const { piece } = game;
  const newRow = piece.row + dy;
  const newCol = piece.col + dx;
  if (isValidPosition(game.board, piece.type, piece.rotation, newRow, newCol)) {
    piece.row = newRow;
    piece.col = newCol;
    return true;
  }
  if (dy > 0) {
    lockPiece(game);
  }
  return false;
}

export function rotate(game) {
  if (!game.piece || game.gameOver) return false;
  const { piece } = game;
  const rotations = PIECES[piece.type].rotations.length;
  const newRotation = (piece.rotation + 1) % rotations;
  if (isValidPosition(game.board, piece.type, newRotation, piece.row, piece.col)) {
    piece.rotation = newRotation;
    return true;
  }
  return false;
}

export function tickGravity(game) {
  if (!game.playing || game.gameOver || !game.piece) return;
  move(game, 0, 1);
}

export function resetGame(game) {
  game.board = createEmptyBoard();
  game.score = 0;
  game.gameOver = false;
  game.playing = false;
  game.piece = null;
}

export function startPlaying(game) {
  if (game.playing && !game.gameOver) return;
  resetGame(game);
  game.playing = true;
  spawnPiece(game);
}

export function getCellsForPiece(piece) {
  if (!piece) return [];
  const matrix = getMatrix(piece.type, piece.rotation);
  const cells = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (matrix[r][c]) {
        cells.push({
          row: piece.row + r,
          col: piece.col + c,
          type: piece.type,
        });
      }
    }
  }
  return cells;
}
