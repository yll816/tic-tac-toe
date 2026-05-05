const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const status = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const resetScoresBtn = document.getElementById('reset-scores');
const difficultySelect = document.getElementById('difficulty');
const difficultyContainer = document.getElementById('difficulty-container');
const modeBtns = document.querySelectorAll('.mode-btn');

let gameState = Array(9).fill(null);
let gameActive = true;
let currentPlayer = 'X';
let gameMode = 'ai';
let scores = { p1: 0, p2: 0, tie: 0 };

const winConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function getScoreElements() {
  return {
    p1: document.getElementById('p1-score'),
    p2: document.getElementById('p2-score'),
    tie: document.getElementById('tie-score')
  };
}

function checkWinner(boardState) {
  for (const [a, b, c] of winConditions) {
    if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
      return { winner: boardState[a], line: [a, b, c] };
    }
  }
  return null;
}

function isDraw(boardState) {
  return boardState.every(cell => cell !== null);
}

function minimax(boardState, depth, isMaximizing, alpha, beta) {
  const result = checkWinner(boardState);
  if (result) return result.winner === 'O' ? 10 - depth : depth - 10;
  if (isDraw(boardState)) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!boardState[i]) {
        boardState[i] = 'O';
        best = Math.max(best, minimax(boardState, depth + 1, false, alpha, beta));
        boardState[i] = null;
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!boardState[i]) {
        boardState[i] = 'X';
        best = Math.min(best, minimax(boardState, depth + 1, true, alpha, beta));
        boardState[i] = null;
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  }
}

function getAIMove() {
  const difficulty = difficultySelect.value;
  const emptyCells = gameState.map((v, i) => v === null ? i : null).filter(v => v !== null);

  if (difficulty === 'easy') {
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
  }

  if (difficulty === 'medium' && Math.random() < 0.35) {
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
  }

  let bestScore = -Infinity;
  let bestMove = emptyCells[0];

  for (const i of emptyCells) {
    gameState[i] = 'O';
    const score = minimax(gameState, 0, false, -Infinity, Infinity);
    gameState[i] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = i;
    }
  }

  return bestMove;
}

function handleCellClick(e) {
  const cell = e.target;
  const index = parseInt(cell.dataset.index);

  if (!gameActive || gameState[index] || cell.classList.contains('taken')) return;

  if (gameMode === 'ai' && currentPlayer === 'O') return;

  makeMove(index, currentPlayer);

  if (!gameActive) return;

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';

  if (gameMode === 'ai' && currentPlayer === 'O') {
    gameActive = false;
    status.textContent = "AI is thinking...";

    setTimeout(() => {
      const aiMove = getAIMove();
      makeMove(aiMove, 'O');

      const result = checkWinner(gameState);
      if (result || isDraw(gameState)) return;

      currentPlayer = 'X';
      gameActive = true;
      status.textContent = "Player 1's turn (X)";
    }, 300);
  } else {
    const name = currentPlayer === 'X' ? "Player 1" : "Player 2";
    status.textContent = `${name}'s turn (${currentPlayer})`;
  }
}

function makeMove(index, player) {
  gameState[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add('taken', player.toLowerCase());

  const result = checkWinner(gameState);
  if (result) {
    gameActive = false;
    result.line.forEach(i => cells[i].classList.add('win'));
    if (result.winner === 'X') {
      scores.p1++;
      status.textContent = gameMode === 'ai' ? "You win!" : "Player 1 wins!";
    } else {
      scores.p2++;
      status.textContent = gameMode === 'ai' ? "AI wins!" : "Player 2 wins!";
    }
    updateScoreboard();
    return;
  }

  if (isDraw(gameState)) {
    gameActive = false;
    status.textContent = "It's a tie!";
    scores.tie++;
    updateScoreboard();
  }
}

function updateScoreboard() {
  const els = getScoreElements();
  if (els.p1) els.p1.textContent = scores.p1;
  if (els.p2) els.p2.textContent = scores.p2;
  if (els.tie) els.tie.textContent = scores.tie;
}

function updateLabels() {
  const els = getScoreElements();
  if (gameMode === 'ai') {
    els.p1.parentElement.textContent = '';
    els.p1.parentElement.innerHTML = `You (X): <span id="p1-score">${scores.p1}</span>`;
    els.p2.parentElement.textContent = '';
    els.p2.parentElement.innerHTML = `AI (O): <span id="p2-score">${scores.p2}</span>`;
    difficultyContainer.style.display = 'block';
  } else {
    els.p1.parentElement.textContent = '';
    els.p1.parentElement.innerHTML = `Player 1 (X): <span id="p1-score">${scores.p1}</span>`;
    els.p2.parentElement.textContent = '';
    els.p2.parentElement.innerHTML = `Player 2 (O): <span id="p2-score">${scores.p2}</span>`;
    difficultyContainer.style.display = 'none';
  }
}

function resetGame() {
  gameState = Array(9).fill(null);
  gameActive = true;
  currentPlayer = 'X';
  status.textContent = "Player 1's turn (X)";
  cells.forEach(cell => {
    cell.textContent = '';
    cell.classList.remove('taken', 'x', 'o', 'win');
  });
}

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    modeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    gameMode = btn.dataset.mode;
    scores = { p1: 0, p2: 0, tie: 0 };
    updateLabels();
    updateScoreboard();
    resetGame();
  });
});

restartBtn.addEventListener('click', resetGame);
resetScoresBtn.addEventListener('click', () => {
  scores = { p1: 0, p2: 0, tie: 0 };
  updateScoreboard();
  resetGame();
});
difficultySelect.addEventListener('change', resetGame);

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
