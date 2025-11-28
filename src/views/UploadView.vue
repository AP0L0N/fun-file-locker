<script setup>
import { ref, computed } from 'vue'

const file = ref(null)
const isDragging = ref(false)
const generatedLink = ref('')
const selectedGames = ref(['tictactoe', 'maze', 'trivia'])
const funMode = ref(true)

const gameOptions = [
  { id: 'tictactoe', label: 'Tic-Tac-Toe', icon: '⭕' },
  { id: 'maze', label: 'Maze Run', icon: '🌀' },
  { id: 'trivia', label: 'Trivia', icon: '❓' }
]

const onFileChange = (e) => {
  const selected = e.target.files[0]
  if (selected) {
    file.value = selected
  }
}

const onDrop = (e) => {
  isDragging.value = false
  const dropped = e.dataTransfer.files[0]
  if (dropped) {
    file.value = dropped
  }
}

const toggleGame = (id) => {
  if (selectedGames.value.includes(id)) {
    // Prevent deselecting the last one
    if (selectedGames.value.length > 1) {
      selectedGames.value = selectedGames.value.filter(g => g !== id)
    }
  } else {
    selectedGames.value.push(id)
  }
}

const generateLink = () => {
  if (!file.value) return

  // Mock "upload" by encoding metadata in URL
  const metadata = {
    name: file.value.name,
    size: file.value.size,
    type: file.value.type,
    games: selectedGames.value,
    funMode: funMode.value
  }
  
  // In a real app, we'd upload and get an ID. Here we encode state.
  const state = btoa(JSON.stringify(metadata))
  const baseUrl = window.location.origin + window.location.pathname
  generatedLink.value = `${baseUrl}#/unlock?data=${state}`
}

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(generatedLink.value)
    alert('Link copied to clipboard!')
  } catch (err) {
    console.error('Failed to copy', err)
  }
}

const fileSize = computed(() => {
  if (!file.value) return ''
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(file.value.size) / Math.log(k))
  return parseFloat((file.value.size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
})
</script>

<template>
  <div class="container fade-in">
    <div class="header">
      <h1 class="title">File Fun Locker 🔒</h1>
      <p class="subtitle">Secure your files with a game! They play to download.</p>
    </div>

    <div class="card">
      <!-- File Upload Area -->
      <div 
        class="upload-area"
        :class="{ 'dragging': isDragging, 'has-file': file }"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="onDrop"
        @click="$refs.fileInput.click()"
      >
        <input 
          type="file" 
          ref="fileInput" 
          class="hidden" 
          @change="onFileChange"
        >
        
        <div v-if="!file" class="upload-placeholder">
          <div class="icon">📁</div>
          <p><strong>Click to upload</strong> or drag and drop</p>
          <p class="hint">Any file type supported</p>
        </div>

        <div v-else class="file-preview">
          <div class="icon">📄</div>
          <div class="file-info">
            <div class="file-name">{{ file.name }}</div>
            <div class="file-size">{{ fileSize }}</div>
          </div>
          <button class="remove-btn" @click.stop="file = null">✕</button>
        </div>
      </div>

      <!-- Game Selection -->
      <div class="section">
        <label class="label">Choose Lock Type (Games)</label>
        <div class="checkbox-group">
          <div 
            v-for="game in gameOptions" 
            :key="game.id"
            class="checkbox-card"
            :class="{ active: selectedGames.includes(game.id) }"
            @click="toggleGame(game.id)"
          >
            <span>{{ game.icon }}</span>
            <span>{{ game.label }}</span>
            <span v-if="selectedGames.includes(game.id)" class="check">✓</span>
          </div>
        </div>
      </div>

      <!-- Fun Mode Toggle -->
      <div class="section">
        <div 
          class="checkbox-card fun-mode-card"
          :class="{ active: funMode }"
          @click="funMode = !funMode"
        >
          <span>😈</span>
          <span>Enable Fun Mode</span>
          <span v-if="funMode" class="check">✓</span>
        </div>
        <p class="hint mt-2">Adds some "unexpected" twists to the games.</p>
      </div>

      <!-- Action -->
      <div class="actions">
        <button 
          class="btn btn-primary full-width" 
          :disabled="!file"
          @click="generateLink"
        >
          {{ generatedLink ? 'Link Generated!' : 'Lock & Generate Link 🔗' }}
        </button>
      </div>

      <!-- Result -->
      <div v-if="generatedLink" class="result-area fade-in">
        <label class="label">Your Share Link</label>
        <div class="link-box">
          <input type="text" :value="generatedLink" readonly>
          <button class="btn btn-copy" @click="copyLink">Copy</button>
        </div>
        <p class="hint">Link expires in 24 hours (simulated)</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header {
  text-align: center;
  margin-bottom: 3rem;
}

.upload-area {
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-md);
  padding: 3rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 2rem;
  background: rgba(255, 255, 255, 0.02);
}

.upload-area:hover, .upload-area.dragging {
  border-color: var(--color-accent);
  background: rgba(99, 102, 241, 0.05);
}

.upload-area.has-file {
  border-style: solid;
  border-color: var(--color-accent);
  padding: 1.5rem;
}

.hidden {
  display: none;
}

.icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.upload-placeholder p {
  margin: 0.5rem 0;
  color: var(--color-text-primary);
}

.hint {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.file-preview {
  display: flex;
  align-items: center;
  gap: 1rem;
  text-align: left;
}

.file-preview .icon {
  font-size: 2rem;
  margin-bottom: 0;
}

.file-info {
  flex: 1;
}

.file-name {
  font-weight: 600;
  word-break: break-all;
}

.file-size {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.remove-btn {
  background: none;
  border: none;
  color: var(--color-text-secondary);
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;
}

.remove-btn:hover {
  color: #ef4444;
}

.section {
  margin-bottom: 2rem;
}

.full-width {
  width: 100%;
  font-size: 1.1rem;
  padding: 1rem;
}

.result-area {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid var(--color-border);
}

.link-box {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.link-box input {
  flex: 1;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--color-border);
  padding: 0.75rem;
  border-radius: var(--radius-md);
  color: var(--color-text-primary);
  font-family: monospace;
}

.btn-copy {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border);
  color: var(--color-text-primary);
}

.btn-copy:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.check {
  color: var(--color-accent);
  font-weight: bold;
  margin-left: auto;
}

.fun-mode-card {
  border: 1px dashed var(--color-accent);
}

.mt-2 {
  margin-top: 0.5rem;
}
</style>
