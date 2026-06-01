import { COLS, ROWS, CELL_SIZE, COLORS, GRAVITY_MS } from './constants.js';
import {
  createGame,
  startPlaying,
  resetGame,
  move,
  rotate,
  tickGravity,
  getCellsForPiece,
} from './game.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');

const game = createGame();
let gravityTimer = null;

function updateStatus() {
  if (game.gameOver) {
    statusEl.textContent = 'Game Over — press R to restart';
  } else if (!game.playing) {
    statusEl.textContent = 'Press any arrow key to start';
  } else {
    statusEl.textContent = 'Playing';
  }
}

function updateScore() {
  scoreEl.textContent = String(game.score);
}

function drawCell(col, row, colorIndex) {
  const x = col * CELL_SIZE;
  const y = row * CELL_SIZE;
  const color = COLORS[colorIndex];
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
}

function drawGrid() {
  ctx.strokeStyle = '#2a2a40';
  ctx.lineWidth = 1;
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * CELL_SIZE, 0);
    ctx.lineTo(c * CELL_SIZE, ROWS * CELL_SIZE);
    ctx.stroke();
  }
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * CELL_SIZE);
    ctx.lineTo(COLS * CELL_SIZE, r * CELL_SIZE);
    ctx.stroke();
  }
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = game.board[r][c];
      if (cell) {
        drawCell(c, r, cell);
      }
    }
  }

  if (game.piece) {
    for (const { row, col, type } of getCellsForPiece(game.piece)) {
      if (row >= 0) {
        drawCell(col, row, type);
      }
    }
  }

  updateScore();
  updateStatus();
  requestAnimationFrame(draw);
}

function startGravity() {
  if (gravityTimer) clearInterval(gravityTimer);
  gravityTimer = setInterval(() => {
    tickGravity(game);
  }, GRAVITY_MS);
}

function ensurePlaying() {
  if (!game.playing || game.gameOver) {
    startPlaying(game);
    startGravity();
  }
}

function restart() {
  resetGame(game);
  if (gravityTimer) {
    clearInterval(gravityTimer);
    gravityTimer = null;
  }
  updateStatus();
  updateScore();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') {
    restart();
    return;
  }

  const arrowKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'];
  if (arrowKeys.includes(e.key)) {
    e.preventDefault();
    if (game.gameOver) return;
    ensurePlaying();
  }

  if (!game.playing || game.gameOver) return;

  switch (e.key) {
    case 'ArrowLeft':
      move(game, -1, 0);
      break;
    case 'ArrowRight':
      move(game, 1, 0);
      break;
    case 'ArrowDown':
      move(game, 0, 1);
      break;
    case 'ArrowUp':
      rotate(game);
      break;
    default:
      break;
  }
});

requestAnimationFrame(draw);
