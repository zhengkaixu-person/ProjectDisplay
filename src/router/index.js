import { createRouter, createWebHashHistory } from 'vue-router'
import { pinia, useUserStore } from '@/stores'
import { validSession } from '@/services/access'

const router = createRouter({
  // Hash 路由无需服务器为前端子路径配置 index.html 回退。
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path === from.path) return
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'entry', component: () => import('@/views/EntryView.vue') },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('@/views/GalleryView.vue'),
      meta: { auth: true },
    },
    {
      path: '/projects/:id',
      name: 'project',
      component: () => import('@/views/ProjectView.vue'),
      meta: { auth: true },
    },
    {
      path: '/code/:id?',
      name: 'code',
      component: () => import('@/views/CodeView.vue'),
      meta: { auth: true },
    },
    {
      path: '/journey',
      name: 'journey',
      component: () => import('@/views/JourneyView.vue'),
      meta: { auth: true },
    },
    {
      path: '/admin/:section?',
      name: 'admin',
      component: () => import('@/views/AdminView.vue'),
      meta: { auth: true, admin: true },
    },
    { path: '/:pathMatch(.*)*', redirect: '/projects' },
  ],
})

router.beforeEach((to) => {
  const user = useUserStore(pinia)
  const session = validSession(user.token)
  if (to.meta.auth && !session) {
    const expired = !!user.token
    user.logout()
    return {
      name: 'entry',
      query: { ...(expired ? { reason: 'expired' } : {}), redirect: to.fullPath },
    }
  }
  if (to.meta.admin && session?.role !== 'admin') return { name: 'projects' }
})

export default router
