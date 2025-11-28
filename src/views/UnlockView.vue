<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TicTacToe from '../components/games/TicTacToe.vue'
import MazeGame from '../components/games/MazeGame.vue'
import TriviaGame from '../components/games/TriviaGame.vue'

const route = useRoute()
const router = useRouter()

const fileData = ref(null)
const error = ref(null)
const isUnlocked = ref(false)
const activeGame = ref(null)

const components = {
  'tictactoe': TicTacToe,
  'maze': MazeGame,
  'trivia': TriviaGame
}

onMounted(() => {
  const data = route.query.data
  if (!data) {
    error.value = "Invalid Link. No file data found."
    return
  }

  try {
    const json = atob(data)
    fileData.value = JSON.parse(json)
    
    // Select random game
    const allowedGames = fileData.value.games || ['tictactoe', 'maze', 'trivia']
    if (allowedGames.length === 0) {
      activeGame.value = 'tictactoe' // Fallback
    } else {
      const randomIndex = Math.floor(Math.random() * allowedGames.length)
      activeGame.value = allowedGames[randomIndex]
    }
  } catch (e) {
    error.value = "Corrupted Link. Unable to read file data."
    console.error(e)
  }
})

const handleUnlock = () => {
  isUnlocked.value = true
}

const downloadFile = () => {
  // Mock download
  alert(`Downloading ${fileData.value.name}...`)
}

const fileSize = computed(() => {
  if (!fileData.value) return ''
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(fileData.value.size) / Math.log(k))
  return parseFloat((fileData.value.size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
})
</script>

<template>
  <div class="container fade-in">
    <div class="header">
      <h1 class="title">File Locked 🔒</h1>
      <p v-if="!isUnlocked && !error" class="subtitle">Play the game to unlock your file!</p>
      <p v-else-if="isUnlocked" class="subtitle success-text">File Unlocked Successfully!</p>
    </div>

    <div v-if="error" class="card error-card">
      <h3>⚠️ Error</h3>
      <p>{{ error }}</p>
      <button class="btn btn-primary mt-4" @click="router.push('/')">Create New Lock</button>
    </div>

    <div v-else-if="fileData" class="card">
      <!-- File Info Header -->
      <div class="file-summary">
        <div class="icon">📄</div>
        <div class="info">
          <div class="name">{{ fileData.name }}</div>
          <div class="meta">{{ fileSize }} • {{ fileData.type || 'Unknown Type' }}</div>
        </div>
        <div class="status-badge" :class="{ unlocked: isUnlocked }">
          {{ isUnlocked ? 'UNLOCKED' : 'LOCKED' }}
        </div>
      </div>

      <hr class="divider">

      <!-- Game Area -->
      <div v-if="!isUnlocked" class="game-area">
        <component 
          :is="components[activeGame]" 
          :fun-mode="fileData.funMode"
          @unlock="handleUnlock"
        />
      </div>

      <!-- Download Area -->
      <div v-else class="download-area fade-in">
        <div class="success-icon">🎉</div>
        <h2>Congratulations!</h2>
        <p>You've beaten the lock. Your file is ready.</p>
        
        <button class="btn btn-primary download-btn" @click="downloadFile">
          Download File ⬇️
        </button>
        
        <button class="btn btn-secondary mt-4" @click="router.push('/')">
          Lock Another File
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header {
  text-align: center;
  margin-bottom: 2rem;
}

.success-text {
  color: #4ade80;
  font-weight: bold;
}

.error-card {
  text-align: center;
  border-color: #ef4444;
}

.file-summary {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 1.5rem;
}

.file-summary .icon {
  font-size: 2.5rem;
}

.info {
  flex: 1;
}

.name {
  font-weight: 700;
  font-size: 1.1rem;
  word-break: break-all;
}

.meta {
  color: var(--color-text-secondary);
  font-size: 0.9rem;
}

.status-badge {
  background: #ef4444;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 1px;
}

.status-badge.unlocked {
  background: #4ade80;
  color: #064e3b;
}

.divider {
  border: none;
  border-top: 1px solid var(--color-border);
  margin: 0 0 2rem 0;
}

.game-area {
  min-height: 300px;
  display: flex;
  justify-content: center;
}

.download-area {
  text-align: center;
  padding: 2rem 0;
}

.success-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.download-btn {
  font-size: 1.2rem;
  padding: 1rem 3rem;
  margin-top: 1.5rem;
}

.btn-secondary {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  margin-top: 1rem;
  display: block;
  margin-left: auto;
  margin-right: auto;
}

.btn-secondary:hover {
  color: var(--color-text-primary);
  border-color: var(--color-text-primary);
}

.mt-4 { margin-top: 1.5rem; }
</style>
