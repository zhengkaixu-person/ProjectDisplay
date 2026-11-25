import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  // Hash 路由无需服务器为前端子路径配置 index.html 回退。
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [],
})

export default router
