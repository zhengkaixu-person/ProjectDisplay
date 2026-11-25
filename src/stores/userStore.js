import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

const KEY = 'vue3-template.user'
function restore() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}
  } catch {
    return {}
  }
}

export const useUserStore = defineStore('user', () => {
  const cached = restore()
  const userName = ref(typeof cached.userName === 'string' ? cached.userName : '')
  const token = ref(typeof cached.token === 'string' ? cached.token : '')
  const userId = ref(cached.userId ?? null)
  const isLoggedIn = computed(() => !!token.value)

  // 会话级保存：刷新保留，关闭浏览器会话后清理；不存密码和恢复码。
  watch(
    [userName, token, userId],
    () => {
      try {
        if (!token.value) sessionStorage.removeItem(KEY)
        else
          sessionStorage.setItem(
            KEY,
            JSON.stringify({ userName: userName.value, token: token.value, userId: userId.value }),
          )
      } catch {
        /* 存储被禁用时，仍可使用当前页面的内存状态。 */
      }
    },
    { flush: 'sync' },
  )

  function setUser(data = {}) {
    if ('userName' in data || 'username' in data)
      userName.value = String(data.userName ?? data.username ?? '')
    if ('userId' in data || 'id' in data) userId.value = data.userId ?? data.id ?? null
    if ('token' in data) token.value = String(data.token ?? '')
  }
  function setToken(value) {
    token.value = String(value ?? '')
  }
  function logout() {
    token.value = ''
    userName.value = ''
    userId.value = null
  }
  return { userName, token, userId, isLoggedIn, setUser, setToken, logout }
})
