# Sudoku Solver Web Application

A fully interactive Sudoku solver and player built with **HTML, CSS, and vanilla JavaScript** — no frameworks, no dependencies.

🔗 **Live demo:** _(add your GitHub Pages link here after deployment)_

## Features

- **Recursive backtracking algorithm** that solves any valid 9x9 Sudoku puzzle in real time
- **Dynamic 9x9 input grid** with live validation — conflicting numbers are instantly highlighted
- **Play / Solve mode toggle**
  - *Play mode*: choose a puzzle (easy/medium/hard) and fill it in yourself
  - *Solve mode*: type in your own puzzle from a book or app, then let the algorithm solve it
- **Keyboard navigation**: arrow keys to move between cells, number keys to fill, Backspace/Delete to erase
- **On-screen number pad** for mouse/touch input
- **Personalized greeting** stored via `localStorage` — remembers your name between visits
- Responsive layout that works on desktop and mobile

## Tech Stack

- HTML5
- CSS3 (Grid layout, custom properties, no frameworks)
- Vanilla JavaScript (ES6+)

## How the solver works

The solver uses a classic **recursive backtracking** approach:

1. Find the next empty cell.
2. Try digits 1–9 in that cell.
3. For each digit, check row, column, and 3x3 box constraints.
4. If valid, place it and recurse into the next empty cell.
5. If a later cell has no valid options, backtrack and try the next digit.
6. Repeat until the grid is full (solved) or all options are exhausted (no solution).

This is implemented in `script.js` inside the `solveSudoku()` function.

## Project Structure

```
sudoku-solver/
├── index.html      # Page structure and layout
├── style.css        # Styling, grid layout, responsive design
├── script.js        # Game logic, solver algorithm, event handling
└── README.md         # This file
```

## Running locally

No build step or server required — it's plain static files.

1. Download or clone this repository.
2. Open `index.html` directly in your browser

   — or, for a local dev server (recommended so localStorage behaves consistently):

   ```bash
   # Python 3
   python -m http.server 8000
   # then visit http://localhost:8000
   ```

## How to Play

- Click any empty (non-given) cell to select it, then type a number 1–9.
- Use arrow keys to move around the grid quickly.
- Press Backspace/Delete (or the Erase button) to clear a cell.
- Click **Check Progress** anytime to validate your current entries.
- Switch to **Solve Mode** to input a puzzle from scratch, then hit **Solve Puzzle**.

## Author

Built as a self-project to practice algorithms (backtracking), DOM manipulation, and responsive UI design.

## License

MIT — feel free to use this project for learning or as a portfolio piece.
