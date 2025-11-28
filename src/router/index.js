import { createRouter, createWebHashHistory } from 'vue-router'
import UploadView from '../views/UploadView.vue'
import UnlockView from '../views/UnlockView.vue'

const router = createRouter({
  history: createWebHashHistory(), // Use Hash history for simple static hosting compatibility
  routes: [
    {
      path: '/',
      name: 'home',
      component: UploadView
    },
    {
      path: '/unlock',
      name: 'unlock',
      component: UnlockView
    }
  ]
})

export default router
