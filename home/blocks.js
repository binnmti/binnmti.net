const W = 10, H = 20;
const shapes = [
  [[1, 1, 1, 1]],
  [[2, 2], [2, 2]],
  [[0, 3, 0], [3, 3, 3]],
  [[0, 4, 4], [4, 4, 0]],
  [[5, 5, 0], [0, 5, 5]],
  [[6, 0, 0], [6, 6, 6]],
  [[0, 0, 7], [7, 7, 7]],
];
const colors = ['', '#5ad1e6', '#f5c518', '#b58cff', '#5ee6a8', '#ff6b7a', '#6b9bff', '#ffa94d'];

export function newGame(random = Math.random) {
  const shape = () => shapes[Math.floor(random() * shapes.length)];
  const game = { board: Array.from({ length: H }, () => Array(W).fill(0)), shape, next: shape(), lines: 0, over: false };
  spawn(game);
  return game;
}

function spawn(game) {
  game.piece = game.next;
  game.next = game.shape();
  game.x = Math.floor((W - game.piece[0].length) / 2);
  game.y = 0;
  game.over = !fits(game, game.piece, game.x, game.y);
}

function fits({ board }, piece, px, py) {
  return piece.every((row, y) => row.every((c, x) => !c || board[py + y]?.[px + x] === 0));
}

export function move(game, dx, dy) {
  if (game.over || !fits(game, game.piece, game.x + dx, game.y + dy)) return false;
  game.x += dx;
  game.y += dy;
  return true;
}

export function rotate(game) {
  const turned = game.piece[0].map((_, x) => game.piece.map(row => row[x]).reverse());
  const shift = [0, -1, 1, -2, 2, -3].find(dx => fits(game, turned, game.x + dx, game.y));
  if (game.over || shift === undefined) return;
  game.piece = turned;
  game.x += shift;
}

export function step(game) {
  if (game.over || move(game, 0, 1)) return;
  game.piece.forEach((row, y) => row.forEach((c, x) => { if (c) game.board[game.y + y][game.x + x] = c; }));
  const rest = game.board.filter(row => row.includes(0));
  game.lines += H - rest.length;
  game.board = [...Array.from({ length: H - rest.length }, () => Array(W).fill(0)), ...rest];
  spawn(game);
}

export function drop(game) {
  while (move(game, 0, 1));
  step(game);
}

export function play(dialog) {
  const canvas = dialog.querySelector('canvas');
  const g = canvas.getContext('2d');
  const size = canvas.height / H;
  let game = newGame(), last = performance.now(), frame;

  const actions = {
    ArrowLeft: () => move(game, -1, 0),
    ArrowRight: () => move(game, 1, 0),
    ArrowDown: () => step(game),
    ArrowUp: () => rotate(game),
    ' ': () => drop(game),
  };
  const act = key => game.over ? key === 'ArrowUp' && (game = newGame()) : actions[key]();

  const cells = (rows, px, py) => rows.forEach((row, y) => row.forEach((c, x) => {
    if (!c) return;
    g.fillStyle = colors[c];
    g.fillRect((px + x) * size + 2, (py + y) * size + 2, size - 4, size - 4);
  }));

  function tick(now) {
    if (now - last > Math.max(100, 700 - game.lines * 15)) { step(game); last = now; }
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.strokeStyle = '#232b3b';
    g.lineWidth = 2;
    g.strokeRect(1, 1, W * size, canvas.height - 2);
    cells(game.board, 0, 0);
    cells(game.piece, game.x, game.y);
    g.fillStyle = '#98a2b3';
    g.font = `${size * .7}px monospace`;
    g.fillText('NEXT', (W + .7) * size, size);
    g.fillText('LINES', (W + .7) * size, size * 6);
    g.fillText(game.lines, (W + .7) * size, size * 7);
    cells(game.next, W + .7, 1.6);
    if (game.over) {
      g.fillStyle = '#0b0e14cc';
      g.fillRect(0, 0, W * size, canvas.height);
      g.fillStyle = '#e6e9ef';
      g.textAlign = 'center';
      g.fillText('GAME OVER', W * size / 2, size * 9.5);
      g.fillText('↑ で再挑戦', W * size / 2, size * 11);
      g.textAlign = 'start';
    }
    frame = requestAnimationFrame(tick);
  }

  dialog.onkeydown = e => {
    if (!(e.key in actions)) return;
    e.preventDefault();
    act(e.key);
  };
  dialog.querySelectorAll('[data-key]').forEach(button => button.onpointerdown = e => {
    e.preventDefault();
    act(button.dataset.key);
  });
  dialog.onclose = () => cancelAnimationFrame(frame);
  dialog.showModal();
  frame = requestAnimationFrame(tick);
}
