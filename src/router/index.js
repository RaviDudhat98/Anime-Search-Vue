import { createRouter, createWebHistory } from 'vue-router'
import AnimeList from '@/components/AnimeList.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: AnimeList,
    },
  ],
})

export default router
