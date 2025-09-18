const Gameboard = (() => {
  // Matriz 3x3 con valores: null, 'X' o 'O'
  let board = [
    [null, null, null],
    [null, null, null],
    [null, null, null]
  ];

  const resetBoard = () => {
    board = [
      [null, null, null],
      [null, null, null],
      [null, null, null]
    ];
  };

  const getBoard = () => board;

  const setCell = (row, col, symbol) => {
    if (!board[row][col]) {
      board[row][col] = symbol;
      return true;
    }
    return false;
  };

  return { getBoard, setCell, resetBoard };
})();

const Player = (name, symbol) => {
  return { name, symbol };
};

const GameController = (() => {
  let players = [];
  let currentPlayerIndex = 0;
  let gameOver = false;

  const winningCombinations = [
    // filas
    [[0, 0], [0, 1], [0, 2]],
    [[1, 0], [1, 1], [1, 2]],
    [[2, 0], [2, 1], [2, 2]],
    // columnas
    [[0, 0], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1]],
    [[0, 2], [1, 2], [2, 2]],
    // diagonales
    [[0, 0], [1, 1], [2, 2]],
    [[0, 2], [1, 1], [2, 0]]
  ];

  const startGame = (player1Name, player2Name) => {
    players = [Player(player1Name || "Jugador 1", "X"), Player(player2Name || "Jugador 2", "O")];
    currentPlayerIndex = 0;
    gameOver = false;
    Gameboard.resetBoard();
  };

  const getCurrentPlayer = () => players[currentPlayerIndex];

  const nextTurn = () => {
    currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
  };

  const playTurn = (row, col) => {
    if (gameOver) return false;
    const symbol = getCurrentPlayer().symbol;
    if (Gameboard.setCell(row, col, symbol)) {
      if (checkWin(symbol)) {
        gameOver = true;
        return "win";
      }
      if (checkDraw()) {
        gameOver = true;
        return "draw";
      }
      nextTurn();
      return "continue";
    }
    return false; // celda ocupada
  };

  const checkWin = (symbol) => {
    const board = Gameboard.getBoard();
    return winningCombinations.some(comb => 
      comb.every(([r, c]) => board[r][c] === symbol)
    );
  };

  const checkDraw = () => {
    const board = Gameboard.getBoard();
    return board.flat().every(cell => cell !== null);
  };

  const isGameOver = () => gameOver;

  return { startGame, getCurrentPlayer, playTurn, isGameOver };
})();

const DisplayController = (() => {
  const boardElement = document.getElementById("board");
  const turnIndicator = document.getElementById("turn-indicator");
  const resultMessage = document.getElementById("result-message");
  const startButton = document.getElementById("start-button");
  const resetButton = document.getElementById("reset-button");
  const playerInputs = document.getElementById("player-inputs");
  const gameContainer = document.getElementById("game-container");

  const createBoard = () => {
    boardElement.innerHTML = "";
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.dataset.row = row;
        cell.dataset.col = col;
        cell.addEventListener("click", handleCellClick);
        boardElement.appendChild(cell);
      }
    }
  };

  const updateBoard = () => {
    const board = Gameboard.getBoard();
    const cells = boardElement.querySelectorAll(".cell");
    cells.forEach(cell => {
      const row = cell.dataset.row;
      const col = cell.dataset.col;
      cell.textContent = board[row][col] ? board[row][col] : "";
      cell.classList.toggle("disabled", board[row][col] !== null || GameController.isGameOver());
    });
  };

  const handleCellClick = (e) => {
    if (GameController.isGameOver()) return;
    const row = e.target.dataset.row;
    const col = e.target.dataset.col;
    const result = GameController.playTurn(parseInt(row), parseInt(col));
    if (result) {
      updateBoard();
      if (result === "win") {
        const winner = GameController.getCurrentPlayer().name;
        resultMessage.textContent = `¡${winner} ha ganado!`;
        turnIndicator.textContent = "";
      } else if (result === "draw") {
        resultMessage.textContent = "¡Empate!";
        turnIndicator.textContent = "";
      } else {
        const nextPlayer = GameController.getCurrentPlayer().name;
        turnIndicator.textContent = `Turno de: ${nextPlayer}`;
      }
    }
  };

  const startGame = () => {
    const player1Name = document.getElementById("player1-name").value.trim() || "Jugador 1";
    const player2Name = document.getElementById("player2-name").value.trim() || "Jugador 2";

    GameController.startGame(player1Name, player2Name);

    playerInputs.classList.add("hidden");
    gameContainer.classList.remove("hidden");
    resultMessage.textContent = "";
    turnIndicator.textContent = `Turno de: ${player1Name}`;

    createBoard();
    updateBoard();
  };

  const resetGame = () => {
    GameController.startGame(
      document.getElementById("player1-name").value.trim() || "Jugador 1",
      document.getElementById("player2-name").value.trim() || "Jugador 2"
    );
    resultMessage.textContent = "";
    turnIndicator.textContent = `Turno de: ${GameController.getCurrentPlayer().name}`;
    createBoard();
    updateBoard();
  };

  startButton.addEventListener("click", startGame);
  resetButton.addEventListener("click", resetGame);

  return {};
})();