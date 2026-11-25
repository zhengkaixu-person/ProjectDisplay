import { createPinia } from 'pinia'

// 组件和请求模块共享同一个实例，避免在组件外调用 store 时未初始化。
export const pinia = createPinia()
export { useUserStore } from './userStore'
