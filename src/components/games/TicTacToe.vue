<script setup>
import { ref, defineProps } from 'vue'

const props = defineProps({
  funMode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['unlock'])

const board = ref(Array(9).fill(null))
const player = 'X'
const computer = 'O'
const winner = ref(null)
const isPlayerTurn = ref(true)
const aiWins = ref(0)
const showGotcha = ref(false)
const gotchaTimer = ref(null)

const winPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
]

const checkWin = (squares) => {
  for (const [a, b, c] of winPatterns) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a]
    }
  }
  return null
}

const checkDraw = (squares) => {
  return squares.every(s => s !== null)
}

const makeMove = (index) => {
  if (board.value[index] || winner.value || !isPlayerTurn.value || showGotcha.value) return

  board.value[index] = player
  
  const w = checkWin(board.value)
  if (w) {
    winner.value = w
    if (w === player) setTimeout(() => emit('unlock'), 1000)
    return
  }

  if (checkDraw(board.value)) {
    winner.value = 'draw'
    return
  }

  isPlayerTurn.value = false
  setTimeout(computerMove, 500)
}

const computerMove = () => {
  if (winner.value) return

  // Fun Mode Logic: Cheat!
  if (props.funMode) {
    // 1. Try to win legitimately first
    let move = findWinningMove(computer)
    
    if (move === null) {
      // 2. Block player? Nah, just cheat if we can't win or block.
      // Actually, let's make illegal moves.
      
      // If player is about to win, overwrite their move!
      const playerWinMove = findWinningMove(player)
      if (playerWinMove !== null) {
        // Instead of blocking, let's just steal a spot or overwrite
        // Let's overwrite a random X with O
        const xIndices = board.value.map((v, i) => v === 'X' ? i : null).filter(v => v !== null)
        if (xIndices.length > 0) {
          const steal = xIndices[Math.floor(Math.random() * xIndices.length)]
          board.value[steal] = computer
          move = -1 // Flag that we moved
        }
      }
      
      if (move === null) {
        // Just take two turns? Or pick a random empty spot.
        const emptyIndices = board.value.map((v, i) => v === null ? i : null).filter(v => v !== null)
        if (emptyIndices.length > 0) {
           move = emptyIndices[Math.floor(Math.random() * emptyIndices.length)]
           board.value[move] = computer
           
           // Double move chance!
           if (Math.random() > 0.5 && emptyIndices.length > 1) {
             const emptyIndices2 = board.value.map((v, i) => v === null ? i : null).filter(v => v !== null)
             if (emptyIndices2.length > 0) {
                const move2 = emptyIndices2[Math.floor(Math.random() * emptyIndices2.length)]
                board.value[move2] = computer
             }
           }
        }
      }
    } else {
      board.value[move] = computer
    }
  } else {
    // Normal Logic
    const emptyIndices = board.value.map((v, i) => v === null ? i : null).filter(v => v !== null)
    if (emptyIndices.length > 0) {
      const move = emptyIndices[Math.floor(Math.random() * emptyIndices.length)]
      board.value[move] = computer
    }
  }
  
  const w = checkWin(board.value)
  if (w) {
    winner.value = w
    if (w === computer && props.funMode) {
      aiWins.value++
      if (aiWins.value >= 2) {
        triggerGotcha()
      }
    }
  } else if (checkDraw(board.value)) {
    winner.value = 'draw'
  }
  
  isPlayerTurn.value = true
}

const findWinningMove = (who) => {
  for (let i = 0; i < 9; i++) {
    if (board.value[i] === null) {
      board.value[i] = who
      if (checkWin(board.value) === who) {
        board.value[i] = null
        return i
      }
      board.value[i] = null
    }
  }
  return null
}

const triggerGotcha = () => {
  showGotcha.value = true
  let seconds = 3
  gotchaTimer.value = setInterval(() => {
    seconds--
    if (seconds <= 0) {
      clearInterval(gotchaTimer.value)
      emit('unlock')
    }
  }, 1000)
}

const resetGame = () => {
  board.value = Array(9).fill(null)
  winner.value = null
  isPlayerTurn.value = true
}
</script>

<template>
  <div class="game-container">
    <h2 class="game-title">Beat the AI to Unlock!</h2>
    <p class="status">
      <span v-if="!winner">
        {{ isPlayerTurn ? 'Your Turn (X)' : 'Computer Thinking...' }}
      </span>
      <span v-else-if="winner === player" class="win-msg">You Won! Unlocking...</span>
      <span v-else-if="winner === computer" class="lose-msg">You Lost! Try Again.</span>
      <span v-else>It's a Draw! Try Again.</span>
    </p>

    <div class="board-wrapper">
      <div class="board">
        <div 
          v-for="(cell, index) in board" 
          :key="index" 
          class="cell"
          :class="{ 'x': cell === 'X', 'o': cell === 'O', 'clickable': !cell && !winner && isPlayerTurn }"
          @click="makeMove(index)"
        >
          {{ cell }}
        </div>
      </div>
      
      <div v-if="showGotcha" class="gotcha-overlay">
        <h3>GOTCHA! 😂</h3>
        <p>Okay, I cheated. Unlocking...</p>
      </div>
    </div>

    <button v-if="winner && winner !== player && !showGotcha" class="btn btn-primary mt-4" @click="resetGame">
      Try Again
    </button>
  </div>
</template>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.game-title {
  margin-bottom: 1rem;
  color: var(--color-text-primary);
}

.status {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  height: 1.5rem;
  color: var(--color-text-secondary);
}

.win-msg { color: #4ade80; font-weight: bold; }
.lose-msg { color: #ef4444; font-weight: bold; }

.board-wrapper {
  position: relative;
}

.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  background: var(--color-border);
  padding: 10px;
  border-radius: var(--radius-md);
}

.cell {
  width: 80px;
  height: 80px;
  background: var(--color-bg-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  font-weight: bold;
  cursor: default;
  transition: background 0.2s;
}

.cell.clickable:hover {
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
}

.cell.x { color: var(--color-accent); }
.cell.o { color: #f472b6; }

.gotcha-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #4ade80;
  border-radius: var(--radius-md);
  animation: fadeIn 0.3s ease-out;
  text-align: center;
  padding: 1rem;
}

.gotcha-overlay h3 {
  font-size: 1.5rem;
  margin: 0 0 0.5rem 0;
}

.mt-4 { margin-top: 1.5rem; }
</style>
