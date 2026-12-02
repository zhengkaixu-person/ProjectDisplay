<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores'
import { usePortfolioStore } from '@/stores/portfolio'
import { readSession } from '@/services/access'
import AppIcon from '@/components/AppIcon.vue'
const route = useRoute(),
  router = useRouter(),
  user = useUserStore(),
  content = usePortfolioStore()
const now = ref(Date.now()),
  menu = ref(false)
const session = computed(() => readSession(user.token))
const remaining = computed(() =>
  Math.max(0, Math.ceil(((session.value?.expiresAt || 0) - now.value) / 1000)),
)
const countdown = computed(() =>
  [Math.floor(remaining.value / 3600), Math.floor(remaining.value / 60) % 60, remaining.value % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':'),
)
const isEntry = computed(() => route.name === 'entry'),
  isAdmin = computed(() => route.name === 'admin')
let interval
function checkSession() {
  now.value = Date.now()
  if (user.token && (!session.value || remaining.value <= 0)) {
    user.logout()
    router.replace({ name: 'entry', query: { reason: 'expired' } })
  }
}
function logout() {
  user.logout()
  router.push('/')
}
function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function focusMain() {
  document.getElementById('main')?.focus()
}
watch(
  () => route.fullPath,
  () => (menu.value = false),
)
watch(
  () => user.token,
  (token) => {
    now.value = Date.now()
    if (!token && route.meta.auth) router.replace({ name: 'entry', query: { reason: 'expired' } })
  },
  { flush: 'sync' },
)
onMounted(() => {
  checkSession()
  interval = setInterval(checkSession, 1000)
  document.addEventListener('visibilitychange', checkSession)
})
onUnmounted(() => {
  clearInterval(interval)
  document.removeEventListener('visibilitychange', checkSession)
})
</script>
<template>
  <div
    class="app-shell"
    :class="{ 'motion-off': !content.site.motion, 'entry-shell': isEntry, 'admin-shell': isAdmin }"
  >
    <a class="skip-link" href="#main" @click.prevent="focusMain">跳到主要内容</a>
    <header v-if="!isAdmin" class="site-header">
      <RouterLink :to="isEntry ? '/' : '/projects'" class="brand" aria-label="项目档案首页"
        ><span class="brand-symbol"><i></i><i></i><i></i></span
        ><span
          >{{ content.site.name }}<span class="brand-separator">/</span
          >{{ content.site.title }}</span
        ></RouterLink
      >
      <template v-if="!isEntry"
        ><button
          class="icon-button mobile-menu"
          :aria-expanded="menu"
          aria-label="展开导航"
          @click="menu = !menu"
        >
          <AppIcon :name="menu ? 'close' : 'menu'" />
        </button>
        <nav :class="{ visible: menu }" aria-label="主导航">
          <RouterLink to="/projects" :class="{ active: route.name === 'project' }"
            >项目作品</RouterLink
          ><RouterLink to="/code">代码笔记</RouterLink
          ><RouterLink to="/journey">项目经历</RouterLink
          ><RouterLink v-if="session?.role === 'admin'" to="/admin">管理后台</RouterLink>
        </nav>
        <div class="header-session">
          <span class="session-clock" :class="{ urgent: remaining < 60 }"
            ><AppIcon name="clock" :size="15" />{{ countdown }}</span
          ><button class="icon-button" aria-label="退出访问" @click="logout">
            <AppIcon name="logout" :size="18" />
          </button></div
      ></template>
      <span v-else class="entry-header-note">一个持续更新的个人作品空间</span>
    </header>
    <main id="main" tabindex="-1">
      <RouterView v-slot="{ Component }"
        ><Transition name="page" mode="out-in"
          ><component
            :is="Component"
            :key="route.name === 'admin' ? 'admin' : route.path" /></Transition
      ></RouterView>
    </main>
    <footer v-if="!isEntry && !isAdmin" class="site-footer">
      <span>{{ content.site.name }}的项目档案 <span class="footer-year">© 2026</span></span
      ><span>用页面记录想法，用代码把它实现。</span
      ><button class="text-button" @click="toTop">回到顶部</button>
    </footer>
    <Transition name="toast"
      ><div v-if="content.toast" class="toast-message" role="status">
        <AppIcon name="check" :size="18" />{{ content.toast }}
      </div></Transition
    >
  </div>
</template>
