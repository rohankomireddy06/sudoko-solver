// ===== Puzzle data (0 = empty) =====
const PUZZLES = {
  easy: [
    [5,3,0, 0,7,0, 0,0,0],
    [6,0,0, 1,9,5, 0,0,0],
    [0,9,8, 0,0,0, 0,6,0],

    [8,0,0, 0,6,0, 0,0,3],
    [4,0,0, 8,0,3, 0,0,1],
    [7,0,0, 0,2,0, 0,0,6],

    [0,6,0, 0,0,0, 2,8,0],
    [0,0,0, 4,1,9, 0,0,5],
    [0,0,0, 0,8,0, 0,7,9]
  ],
  medium: [
    [0,0,0, 2,6,0, 7,0,1],
    [6,8,0, 0,7,0, 0,9,0],
    [1,9,0, 0,0,4, 5,0,0],

    [8,2,0, 1,0,0, 0,4,0],
    [0,0,4, 6,0,2, 9,0,0],
    [0,5,0, 0,0,3, 0,2,8],

    [0,0,9, 3,0,0, 0,7,4],
    [0,4,0, 0,5,0, 0,3,6],
    [7,0,3, 0,1,8, 0,0,0]
  ],
  hard: [
    [0,0,0, 6,0,0, 4,0,0],
    [7,0,0, 0,0,3, 6,0,0],
    [0,0,0, 0,9,1, 0,8,0],

    [0,0,0, 0,0,0, 0,0,0],
    [0,5,0, 1,8,0, 0,0,3],
    [0,0,0, 3,0,6, 0,4,5],

    [0,4,0, 2,0,0, 0,6,0],
    [9,0,3, 0,0,0, 0,0,0],
    [0,2,0, 0,0,0, 1,0,0]
  ],
  empty: Array.from({length:9}, () => Array(9).fill(0))
};

// ===== State =====
let grid = [];        // current values
let givenMask = [];   // true if cell is a "given" (locked) cell
let mode = 'play';    // 'play' | 'solve'
let selected = { r: 0, c: 0 };

const boardEl = document.getElementById('board');
const messageEl = document.getElementById('message');
const greetDisplay = document.getElementById('greet-display');

// ===== Greeting via localStorage =====
function initGreeting() {
  const overlay = document.getElementById('greeting-overlay');
  const savedName = localStorage.getItem('sudoku_username');
  if (savedName) {
    overlay.classList.add('hidden');
    showGreeting(savedName);
  } else {
    overlay.classList.remove('hidden');
  }
  document.getElementById('name-submit').addEventListener('click', () => {
    const val = document.getElementById('name-input').value.trim();
    const name = val || 'Player';
    localStorage.setItem('sudoku_username', name);
    overlay.classList.add('hidden');
    showGreeting(name, true);
  });
  document.getElementById('name-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('name-submit').click();
  });
}

function showGreeting(name, justSet = false) {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  greetDisplay.textContent = justSet
    ? `Nice to meet you, ${name}!`
    : `Good ${part}, ${name} — welcome back.`;
}

// ===== Board rendering =====
function buildBoardDOM() {
  boardEl.innerHTML = '';
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r;
      cell.dataset.c = c;
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('tabindex', '-1');
      if ((r + 1) % 3 === 0 && r !== 8) cell.classList.add('row-end-3');
      if ((c + 1) % 3 === 0 && c !== 8) cell.classList.add('col-end-3');
      cell.addEventListener('click', () => selectCell(r, c));
      boardEl.appendChild(cell);
    }
  }
}

function render() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = boardEl.children[r * 9 + c];
      const val = grid[r][c];
      cell.textContent = val === 0 ? '' : val;
      cell.classList.toggle('given', givenMask[r][c]);
      cell.classList.remove('invalid');
    }
  }
  highlightSelection();
  validateBoard();
}

function highlightSelection() {
  for (let i = 0; i < 81; i++) {
    boardEl.children[i].classList.remove('selected', 'peer', 'same-value');
  }
  const { r, c } = selected;
  const selVal = grid[r][c];
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const cell = boardEl.children[i * 9 + j];
      const sameRow = i === r, sameCol = j === c;
      const sameBox = Math.floor(i / 3) === Math.floor(r / 3) && Math.floor(j / 3) === Math.floor(c / 3);
      if (sameRow || sameCol || sameBox) cell.classList.add('peer');
      if (selVal !== 0 && grid[i][j] === selVal) cell.classList.add('same-value');
    }
  }
  boardEl.children[r * 9 + c].classList.add('selected');
}

function selectCell(r, c) {
  selected = { r, c };
  highlightSelection();
}

// ===== Input handling =====
function setCellValue(r, c, val) {
  if (mode === 'play' && givenMask[r][c]) return; // can't edit givens in play mode
  grid[r][c] = val;
  render();
}

document.addEventListener('keydown', (e) => {
  const overlay = document.getElementById('greeting-overlay');
  if (!overlay.classList.contains('hidden')) return; // ignore while greeting modal open

  const { r, c } = selected;
  if (e.key >= '1' && e.key <= '9') {
    setCellValue(r, c, parseInt(e.key, 10));
  } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
    setCellValue(r, c, 0);
  } else if (e.key === 'ArrowUp') {
    selectCell(Math.max(0, r - 1), c); e.preventDefault();
  } else if (e.key === 'ArrowDown') {
    selectCell(Math.min(8, r + 1), c); e.preventDefault();
  } else if (e.key === 'ArrowLeft') {
    selectCell(r, Math.max(0, c - 1)); e.preventDefault();
  } else if (e.key === 'ArrowRight') {
    selectCell(r, Math.min(8, c + 1)); e.preventDefault();
  }
});

document.getElementById('number-pad').addEventListener('click', (e) => {
  const btn = e.target.closest('.num-btn');
  if (!btn) return;
  const num = parseInt(btn.dataset.num, 10);
  setCellValue(selected.r, selected.c, num);
});

// ===== Validation (live) =====
function isValidPlacement(g, r, c, val) {
  if (val === 0) return true;
  for (let i = 0; i < 9; i++) {
    if (i !== c && g[r][i] === val) return false;
    if (i !== r && g[i][c] === val) return false;
  }
  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
  for (let i = br; i < br + 3; i++) {
    for (let j = bc; j < bc + 3; j++) {
      if ((i !== r || j !== c) && g[i][j] === val) return false;
    }
  }
  return true;
}

function validateBoard() {
  let hasInvalid = false;
  let isFull = true;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = grid[r][c];
      if (val === 0) { isFull = false; continue; }
      if (!isValidPlacement(grid, r, c, val)) {
        boardEl.children[r * 9 + c].classList.add('invalid');
        hasInvalid = true;
      }
    }
  }
  if (hasInvalid) {
    setMessage('Conflicting numbers detected — fix the highlighted cells.', 'error');
  } else if (isFull) {
    setMessage('Puzzle complete — nicely solved!', 'success');
  } else {
    setMessage('');
  }
  return !hasInvalid;
}

function setMessage(text, type = '') {
  messageEl.textContent = text;
  messageEl.className = 'message' + (type ? ' ' + type : '');
}

// ===== Recursive backtracking solver =====
function findEmptyCell(g) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (g[r][c] === 0) return [r, c];
    }
  }
  return null;
}

function solveSudoku(g) {
  const empty = findEmptyCell(g);
  if (!empty) return true; // solved
  const [r, c] = empty;
  for (let val = 1; val <= 9; val++) {
    if (isValidPlacement(g, r, c, val)) {
      g[r][c] = val;
      if (solveSudoku(g)) return true;
      g[r][c] = 0; // backtrack
    }
  }
  return false;
}

// ===== Controls =====
function loadPuzzle(level) {
  const source = PUZZLES[level];
  grid = source.map(row => row.slice());
  givenMask = grid.map(row => row.map(v => v !== 0));
  selected = { r: 0, c: 0 };
  render();
  setMessage(level === 'empty' ? 'Empty grid ready — build your own puzzle.' : 'New puzzle loaded. Good luck!');
}

function setMode(newMode) {
  mode = newMode;
  document.querySelectorAll('.mode-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === newMode);
  });
  if (newMode === 'solve') {
    // In solve mode, every filled cell becomes editable "input" (treated as given seed for solving)
    givenMask = grid.map(row => row.map(() => false));
    setMessage('Solve mode: enter your puzzle, then click "Solve Puzzle".');
  } else {
    setMessage('Play mode: fill in the blanks yourself.');
  }
  render();
}

document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

document.getElementById('new-puzzle').addEventListener('click', () => {
  const level = document.getElementById('difficulty').value;
  loadPuzzle(level);
});

document.getElementById('solve-btn').addEventListener('click', () => {
  if (!validateBoard()) {
    setMessage('Fix the conflicting cells before solving.', 'error');
    return;
  }
  const working = grid.map(row => row.slice());
  const solved = solveSudoku(working);
  if (solved) {
    // animate fill for cells that were empty
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          boardEl.children[r * 9 + c].classList.add('solved-fill');
        }
      }
    }
    grid = working;
    render();
    setMessage('Solved using recursive backtracking!', 'success');
  } else {
    setMessage('No solution exists for this puzzle.', 'error');
  }
});

document.getElementById('check-btn').addEventListener('click', () => {
  validateBoard();
});

document.getElementById('clear-btn').addEventListener('click', () => {
  if (mode === 'play') {
    // clear only user-entered cells
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (!givenMask[r][c]) grid[r][c] = 0;
      }
    }
  } else {
    grid = Array.from({ length: 9 }, () => Array(9).fill(0));
  }
  render();
  setMessage('Board cleared.');
});

// ===== Init =====
function init() {
  buildBoardDOM();
  loadPuzzle('medium');
  initGreeting();
}

init();
