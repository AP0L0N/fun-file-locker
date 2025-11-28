<script setup>
import { ref, onMounted, defineProps } from 'vue'

const props = defineProps({
  funMode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['unlock'])

const questions = [
  {
    q: "What is the capital of Australia?",
    options: ["Sydney", "Melbourne", "Canberra", "Brisbane"],
    a: 2 // Index of correct answer
  },
  {
    q: "Which element has the chemical symbol 'Au'?",
    options: ["Silver", "Gold", "Aluminum", "Argon"],
    a: 1
  },
  {
    q: "In which year did the Titanic sink?",
    options: ["1912", "1905", "1920", "1898"],
    a: 0
  },
  {
    q: "Who painted 'The Starry Night'?",
    options: ["Pablo Picasso", "Claude Monet", "Vincent van Gogh", "Leonardo da Vinci"],
    a: 2
  },
  {
    q: "What is the largest planet in our solar system?",
    options: ["Earth", "Mars", "Jupiter", "Saturn"],
    a: 2
  },
  {
    q: "How many bones are in the adult human body?",
    options: ["206", "250", "180", "212"],
    a: 0
  },
  {
    q: "What is the hardest natural substance on Earth?",
    options: ["Gold", "Iron", "Diamond", "Platinum"],
    a: 2
  },
  {
    q: "Which country invented tea?",
    options: ["India", "United Kingdom", "China", "Japan"],
    a: 2
  }
]

const currentQuestion = ref(null)
const selectedOption = ref(null)
const isCorrect = ref(null) // true, false, or null
const showResult = ref(false)
const showGotcha = ref(false)
const gotchaTimer = ref(null)
const fakeCorrectIndex = ref(null) // For troll mode

const loadQuestion = () => {
  const idx = Math.floor(Math.random() * questions.length)
  currentQuestion.value = questions[idx]
  selectedOption.value = null
  isCorrect.value = null
  showResult.value = false
  showGotcha.value = false
  fakeCorrectIndex.value = null
}

const selectOption = (index) => {
  if (showResult.value) return
  selectedOption.value = index
}

const submitAnswer = () => {
  if (selectedOption.value === null) return
  
  showResult.value = true
  
  const actuallyCorrect = selectedOption.value === currentQuestion.value.a
  
  if (actuallyCorrect) {
    if (props.funMode) {
      // TROLL MODE: Mark as wrong!
      isCorrect.value = false
      
      // Pick a random wrong answer to pretend is correct
      const wrongIndices = currentQuestion.value.options.map((_, i) => i).filter(i => i !== currentQuestion.value.a)
      fakeCorrectIndex.value = wrongIndices[Math.floor(Math.random() * wrongIndices.length)]
      
      // Trigger Gotcha after delay
      setTimeout(triggerGotcha, 2500)
    } else {
      isCorrect.value = true
      setTimeout(() => emit('unlock'), 1000)
    }
  } else {
    isCorrect.value = false
  }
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

onMounted(() => {
  loadQuestion()
})
</script>

<template>
  <div class="game-container">
    <h2 class="game-title">Answer to Unlock!</h2>
    <p class="status">General Knowledge Question</p>

    <div v-if="currentQuestion" class="question-card">
      <h3 class="question-text">{{ currentQuestion.q }}</h3>
      
      <div class="options">
        <button 
          v-for="(opt, idx) in currentQuestion.options" 
          :key="idx"
          class="option-btn"
          :class="{ 
            'selected': selectedOption === idx,
            'correct': showResult && !funMode && idx === currentQuestion.a,
            'wrong': showResult && selectedOption === idx && (idx !== currentQuestion.a || (funMode && idx === currentQuestion.a)),
            'fake-correct': showResult && funMode && idx === fakeCorrectIndex
          }"
          @click="selectOption(idx)"
          :disabled="showResult"
        >
          {{ opt }}
        </button>
      </div>

      <div class="actions">
        <button 
          v-if="!showResult"
          class="btn btn-primary" 
          :disabled="selectedOption === null"
          @click="submitAnswer"
        >
          Submit Answer
        </button>
        
        <div v-else class="result-msg">
          <div v-if="showGotcha" class="gotcha-msg fade-in">
            <p class="success">Just Kidding! 😂</p>
            <p>You were actually right. Unlocking...</p>
          </div>
          
          <div v-else-if="isCorrect" class="success">Correct! Unlocking...</div>
          
          <div v-else>
            <p class="error">
              {{ funMode && selectedOption === currentQuestion.a ? "How could you get that wrong? 🤨" : "Wrong Answer!" }}
            </p>
            <button v-if="!funMode || selectedOption !== currentQuestion.a" class="btn btn-secondary" @click="loadQuestion">Try Another Question</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
}

.game-title {
  margin-bottom: 0.5rem;
  color: var(--color-text-primary);
}

.status {
  margin-bottom: 2rem;
  color: var(--color-text-secondary);
}

.question-card {
  background: var(--color-bg-secondary);
  padding: 2rem;
  border-radius: var(--radius-lg);
  width: 100%;
  box-shadow: var(--shadow-lg);
}

.question-text {
  font-size: 1.25rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 2rem;
}

.option-btn {
  padding: 1rem;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid transparent;
  color: var(--color-text-primary);
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 1rem;
}

.option-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.1);
}

.option-btn.selected {
  border-color: var(--color-accent);
  background: rgba(99, 102, 241, 0.1);
}

.option-btn.correct {
  background: rgba(74, 222, 128, 0.2);
  border-color: #4ade80;
  color: #4ade80;
}

.option-btn.wrong {
  background: rgba(239, 68, 68, 0.2);
  border-color: #ef4444;
  color: #ef4444;
}

.option-btn.fake-correct {
  background: rgba(74, 222, 128, 0.2);
  border-color: #4ade80;
  color: #4ade80;
  position: relative;
}

.option-btn.fake-correct::after {
  content: "(Correct)";
  position: absolute;
  right: 1rem;
  font-size: 0.8rem;
  font-weight: bold;
}

.actions {
  display: flex;
  justify-content: center;
}

.result-msg {
  text-align: center;
}

.success {
  color: #4ade80;
  font-weight: bold;
  font-size: 1.2rem;
}

.error {
  color: #ef4444;
  font-weight: bold;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.btn-secondary {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text-primary);
  padding: 0.5rem 1rem;
  border-radius: var(--radius-md);
  cursor: pointer;
}

.btn-secondary:hover {
  border-color: var(--color-text-primary);
}

.gotcha-msg {
  animation: fadeIn 0.5s ease-out;
}
</style>
