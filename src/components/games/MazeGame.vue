<script setup>
import { ref, onMounted, onUnmounted, defineProps } from 'vue'

const props = defineProps({
  funMode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['unlock'])

const canvasRef = ref(null)
const size = 20 // cell size
const cols = 15
const rows = 15
const maze = ref([])
const player = ref({ x: 0, y: 0 })
const goal = ref({ x: cols - 1, y: rows - 1 })
const isWon = ref(false)
const trollCount = ref(0)
const showGotcha = ref(false)
const gotchaTimer = ref(null)

// Directions: Top, Right, Bottom, Left
const directions = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 }
]

const initMaze = () => {
  // Initialize grid with walls
  // cell: { visited: bool, walls: [top, right, bottom, left] }
  const grid = []
  for (let y = 0; y < rows; y++) {
    const row = []
    for (let x = 0; x < cols; x++) {
      row.push({ visited: false, walls: [true, true, true, true] })
    }
    grid.push(row)
  }

  // Recursive Backtracker
  const stack = []
  const start = grid[0][0]
  start.visited = true
  stack.push({ x: 0, y: 0 })

  while (stack.length > 0) {
    const current = stack[stack.length - 1]
    const neighbors = []

    // Check neighbors
    // Top
    if (current.y > 0 && !grid[current.y - 1][current.x].visited) neighbors.push(0)
    // Right
    if (current.x < cols - 1 && !grid[current.y][current.x + 1].visited) neighbors.push(1)
    // Bottom
    if (current.y < rows - 1 && !grid[current.y + 1][current.x].visited) neighbors.push(2)
    // Left
    if (current.x > 0 && !grid[current.y][current.x - 1].visited) neighbors.push(3)

    if (neighbors.length > 0) {
      const nextDir = neighbors[Math.floor(Math.random() * neighbors.length)]
      const nextX = current.x + directions[nextDir].x
      const nextY = current.y + directions[nextDir].y
      
      // Remove walls
      grid[current.y][current.x].walls[nextDir] = false
      const opposite = (nextDir + 2) % 4
      grid[nextY][nextX].walls[opposite] = false
      
      grid[nextY][nextX].visited = true
      stack.push({ x: nextX, y: nextY })
    } else {
      stack.pop()
    }
  }
  
  maze.value = grid
  player.value = { x: 0, y: 0 }
  goal.value = { x: cols - 1, y: rows - 1 }
  isWon.value = false
  trollCount.value = 0
  showGotcha.value = false
  draw()
}

const draw = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  
  ctx.fillStyle = '#1e293b' // bg-secondary
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  
  if (maze.value.length === 0) return

  // Draw Maze
  ctx.strokeStyle = '#94a3b8' // text-secondary
  ctx.lineWidth = 2

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = maze.value[y][x]
      const px = x * size
      const py = y * size
      
      if (cell.walls[0]) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + size, py); ctx.stroke(); }
      if (cell.walls[1]) { ctx.beginPath(); ctx.moveTo(px + size, py); ctx.lineTo(px + size, py + size); ctx.stroke(); }
      if (cell.walls[2]) { ctx.beginPath(); ctx.moveTo(px + size, py + size); ctx.lineTo(px, py + size); ctx.stroke(); }
      if (cell.walls[3]) { ctx.beginPath(); ctx.moveTo(px, py + size); ctx.lineTo(px, py); ctx.stroke(); }
    }
  }

  // Draw Goal
  ctx.fillStyle = '#4ade80'
  ctx.fillRect(goal.value.x * size + 4, goal.value.y * size + 4, size - 8, size - 8)

  // Draw Player
  ctx.fillStyle = '#6366f1' // accent
  ctx.beginPath()
  ctx.arc(player.value.x * size + size/2, player.value.y * size + size/2, size/3, 0, Math.PI * 2)
  ctx.fill()
}

const moveGoal = () => {
  // Move goal to a different corner
  const corners = [
    { x: 0, y: 0 },
    { x: cols - 1, y: 0 },
    { x: 0, y: rows - 1 },
    { x: cols - 1, y: rows - 1 }
  ]
  
  // Filter out current player position and current goal position
  const validCorners = corners.filter(c => 
    !(c.x === player.value.x && c.y === player.value.y) &&
    !(c.x === goal.value.x && c.y === goal.value.y)
  )
  
  const next = validCorners[Math.floor(Math.random() * validCorners.length)]
  goal.value = next
  draw()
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

const movePlayer = (dx, dy) => {
  if (isWon.value || showGotcha.value) return

  const cx = player.value.x
  const cy = player.value.y
  const cell = maze.value[cy][cx]
  
  // Check walls
  // 0: Top, 1: Right, 2: Bottom, 3: Left
  let blocked = false
  if (dy === -1 && cell.walls[0]) blocked = true
  if (dx === 1 && cell.walls[1]) blocked = true
  if (dy === 1 && cell.walls[2]) blocked = true
  if (dx === -1 && cell.walls[3]) blocked = true
  
  if (!blocked) {
    player.value.x += dx
    player.value.y += dy
    draw()
    
    if (player.value.x === goal.value.x && player.value.y === goal.value.y) {
      if (props.funMode && trollCount.value < 2) {
        // Troll logic
        trollCount.value++
        moveGoal()
        
        if (trollCount.value === 2) {
           // After moving twice, next time they try to win (or just wait), we trigger gotcha?
           // User said: "initiate a 3 seconds timer that after it runs out displays a 'gotcha' message and unlocks"
           // Let's trigger it immediately after the 2nd move to be less annoying, or maybe when they get close?
           // "when the user tries to win the second time .. move it again and initiate a 3 seconds timer"
           // So:
           // 1. Win -> Move (Troll 1)
           // 2. Win -> Move (Troll 2) + Start Timer
           triggerGotcha()
        }
      } else {
        isWon.value = true
        setTimeout(() => emit('unlock'), 500)
      }
    }
  }
}

const handleKey = (e) => {
  if (e.key === 'ArrowUp') movePlayer(0, -1)
  if (e.key === 'ArrowRight') movePlayer(1, 0)
  if (e.key === 'ArrowDown') movePlayer(0, 1)
  if (e.key === 'ArrowLeft') movePlayer(-1, 0)
  
  // Prevent scrolling
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
  }
}

onMounted(() => {
  initMaze()
  window.addEventListener('keydown', handleKey)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKey)
  if (gotchaTimer.value) clearInterval(gotchaTimer.value)
})
</script>

<template>
  <div class="game-container">
    <h2 class="game-title">Navigate the Maze!</h2>
    <p class="status">Use Arrow Keys to reach the Green Square.</p>
    
    <div class="canvas-wrapper">
      <canvas 
        ref="canvasRef" 
        :width="cols * size" 
        :height="rows * size"
        class="maze-canvas"
      ></canvas>
      
      <div v-if="showGotcha" class="gotcha-overlay">
        <h3>GOTCHA! 😂</h3>
        <p>Just kidding, unlocking...</p>
      </div>
    </div>
    
    <div class="mobile-controls">
      <button @click="movePlayer(0, -1)">⬆️</button>
      <div class="row">
        <button @click="movePlayer(-1, 0)">⬅️</button>
        <button @click="movePlayer(0, 1)">⬇️</button>
        <button @click="movePlayer(1, 0)">➡️</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.game-title {
  margin-bottom: 0.5rem;
  color: var(--color-text-primary);
}

.status {
  margin-bottom: 1.5rem;
  color: var(--color-text-secondary);
}

.canvas-wrapper {
  position: relative;
}

.maze-canvas {
  background: var(--color-bg-secondary);
  border-radius: 4px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5);
}

.gotcha-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #4ade80;
  border-radius: 4px;
  animation: fadeIn 0.3s ease-out;
}

.gotcha-overlay h3 {
  font-size: 2rem;
  margin: 0 0 0.5rem 0;
}

.mobile-controls {
  display: none; /* Hidden on desktop */
  margin-top: 1.5rem;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.mobile-controls .row {
  display: flex;
  gap: 0.5rem;
}

.mobile-controls button {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  font-size: 1.5rem;
  cursor: pointer;
}

.mobile-controls button:active {
  background: var(--color-accent);
}

@media (max-width: 768px) {
  .mobile-controls {
    display: flex;
  }
}
</style>
