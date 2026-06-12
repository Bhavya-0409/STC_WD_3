const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusElement = document.getElementById('status');
const resetBtn = document.getElementById('reset-btn');
const pvpBtn = document.getElementById('pvp-btn');
const pvcBtn = document.getElementById('pvc-btn');

let boardState = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let isGameActive = true;
let isComputerMode = false;

const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

function handleCellClick(e) {
    const cell = e.target;
    const cellIndex = parseInt(cell.getAttribute('data-index'));

    if (boardState[cellIndex] !== "" || !isGameActive) return;

    makeMove(cell, cellIndex, currentPlayer);
    
    if (checkResult()) return;

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusElement.innerText = `Player ${currentPlayer}'s turn`;

    // Computer Move Logic
    if (isComputerMode && currentPlayer === "O" && isGameActive) {
        statusElement.innerText = "Computer is thinking...";
        boardElement.style.pointerEvents = 'none'; 
        setTimeout(computerMove, 500);
    }
}

function makeMove(cell, index, player) {
    boardState[index] = player;
    cell.innerText = player;
    cell.classList.add(player.toLowerCase());
}

// --- UPGRADED COMPUTER AI LOGIC ---
function computerMove() {
    let targetIndex = -1;

    // 1. Check if Computer (O) can WIN in this move
    targetIndex = findWinningOrBlockingMove("O");

    // 2. If no win, Check if Computer needs to BLOCK Player (X)
    if (targetIndex === -1) {
        targetIndex = findWinningOrBlockingMove("X");
    }

    // 3. If no win or block, take the center if open, otherwise pick random
    if (targetIndex === -1) {
        if (boardState[4] === "") {
            targetIndex = 4;
        } else {
            const emptyCells = [];
            boardState.forEach((val, idx) => {
                if (val === "") emptyCells.push(idx);
            });
            targetIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }
    }

    if (targetIndex !== -1) {
        const targetCell = document.querySelector(`[data-index="${targetIndex}"]`);
        makeMove(targetCell, targetIndex, "O");
    }

    boardElement.style.pointerEvents = 'auto'; 

    if (checkResult()) return;

    currentPlayer = "X";
    statusElement.innerText = `Player ${currentPlayer}'s turn`;
}

// Helper function to scan combinations for vital offensive/defensive moves
function findWinningOrBlockingMove(playerSymbol) {
    for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
        const [a, b, c] = WINNING_COMBINATIONS[i];
        const values = [boardState[a], boardState[b], boardState[c]];
        
        // Count how many spaces the targeted player occupies in this specific line
        const playerCount = values.filter(val => val === playerSymbol).length;
        // Count how many spaces are completely empty
        const emptyCount = values.filter(val => val === "").length;

        // If a player has 2 pieces and 1 empty slot, that's the critical index!
        if (playerCount === 2 && emptyCount === 1) {
            if (boardState[a] === "") return a;
            if (boardState[b] === "") return b;
            if (boardState[c] === "") return c;
        }
    }
    return -1; // No critical move found
}
// --- END OF AI LOGIC ---

function checkResult() {
    let roundWon = false;

    for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
        const [a, b, c] = WINNING_COMBINATIONS[i];
        if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusElement.innerText = `Player ${currentPlayer} Wins! 🎉`;
        isGameActive = false;
        return true;
    }

    if (!boardState.includes("")) {
        statusElement.innerText = "It's a Draw! 🤝";
        isGameActive = false;
        return true;
    }

    return false;
}

function restartGame() {
    boardState = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    isGameActive = true;
    statusElement.innerText = "Player X's turn";
    boardElement.style.pointerEvents = 'auto';
    cells.forEach(cell => {
        cell.innerText = "";
        cell.className = "cell";
    });
}

pvpBtn.addEventListener('click', () => {
    isComputerMode = false;
    pvpBtn.classList.add('active');
    pvcBtn.classList.remove('active');
    restartGame();
});

pvcBtn.addEventListener('click', () => {
    isComputerMode = true;
    pvcBtn.classList.add('active');
    pvpBtn.classList.remove('active');
    restartGame();
});

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', restartGame);