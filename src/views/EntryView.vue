<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ArchiveFolder from '@/components/ArchiveFolder.vue'
import AppIcon from '@/components/AppIcon.vue'
import { useUserStore } from '@/stores'
import { usePortfolioStore } from '@/stores/portfolio'
import { createPreviewToken, validSession } from '@/services/access'
const user = useUserStore(),
  content = usePortfolioStore(),
  router = useRouter(),
  route = useRoute()
const mode = ref('invite'),
  code = ref(''),
  username = ref(''),
  password = ref(''),
  error = ref(''),
  busy = ref(false),
  opened = ref(false)
const hasSession = computed(() => !!validSession(user.token))
async function enter() {
  error.value = ''
  busy.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 450))
    if (mode.value === 'admin') {
      if (username.value !== 'admin' || password.value !== 'demo2026')
        throw new Error('账号或密码不正确，请使用下方的演示账号。')
      user.setUser({
        userName: content.site.name,
        userId: 'admin',
        token: createPreviewToken('admin', 8 * 3600),
      })
    } else {
      const invite = content.redeem(code.value)
      user.setUser({
        userName: '受邀访客',
        userId: invite.id,
        token: createPreviewToken('visitor', invite.duration),
      })
    }
    opened.value = true
    await new Promise((resolve) => setTimeout(resolve, 650))
    const target =
      typeof route.query.redirect === 'string' &&
      route.query.redirect.startsWith('/') &&
      !route.query.redirect.startsWith('//')
        ? route.query.redirect
        : '/projects'
    await router.push(target)
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
function changeMode(value) {
  mode.value = value
  error.value = ''
}
function fillAdmin() {
  username.value = 'admin'
  password.value = 'demo2026'
}
</script>
<template>
  <div class="entry-page">
    <div class="entry-visual">
      <div class="entry-visual-top"><span>页面与实现，放在一起。</span><span>2025—2026</span></div>
      <ArchiveFolder :opened="opened" />
      <div class="entry-visual-bottom">
        <span class="small-spark">✳</span>
        <p>每个项目，都不止一张截图。<br /><span>打开看看页面，也看看背后的想法。</span></p>
      </div>
    </div>
    <section class="entry-form-area">
      <div class="entry-form-inner">
        <div class="entry-greeting"><span class="greeting-line"></span>很高兴在这里见到你</div>
        <h1>{{ mode === 'invite' ? '把项目，\n展开给你看。' : '欢迎回来，\n继续你的创作。' }}</h1>
        <p class="entry-description">
          {{
            mode === 'invite'
              ? '这里收藏了我做过的页面、写过的代码，\n以及把想法变成作品的过程。'
              : '整理项目、补充代码笔记，\n把新的进展放进档案。'
          }}
        </p>
        <div class="entry-tabs" aria-label="访问方式">
          <button
            :class="{ active: mode === 'invite' }"
            :disabled="busy"
            @click="changeMode('invite')"
          >
            受邀访问</button
          ><button
            :class="{ active: mode === 'admin' }"
            :disabled="busy"
            @click="changeMode('admin')"
          >
            管理员</button
          ><span :class="{ right: mode === 'admin' }"></span>
        </div>
        <p v-if="route.query.reason === 'expired'" class="inline-notice" role="status">
          <AppIcon name="clock" :size="17" />访问时间已结束，请重新兑换邀请码。
        </p>
        <form @submit.prevent="enter">
          <template v-if="mode === 'invite'"
            ><label class="field-label" for="invite-code">邀请码</label>
            <div class="entry-control" :class="{ 'is-invalid': error }">
              <AppIcon name="ticket" :size="20" /><input
                id="invite-code"
                v-model="code"
                required
                maxlength="40"
                autocomplete="off"
                placeholder="输入专属于你的邀请码"
                :aria-invalid="!!error"
                :aria-describedby="error ? 'entry-error' : undefined"
                :disabled="busy"
              /></div></template
          ><template v-else
            ><label class="field-label" for="username">管理员账号</label>
            <div class="entry-control" :class="{ 'is-invalid': error }">
              <AppIcon name="folder" :size="19" /><input
                id="username"
                v-model="username"
                required
                autocomplete="username"
                placeholder="输入账号"
                :aria-invalid="!!error"
                :aria-describedby="error ? 'entry-error' : undefined"
                :disabled="busy"
              />
            </div>
            <label class="field-label" for="password">密码</label>
            <div class="entry-control" :class="{ 'is-invalid': error }">
              <AppIcon name="lock" :size="19" /><input
                id="password"
                v-model="password"
                required
                type="password"
                autocomplete="current-password"
                placeholder="输入密码"
                :aria-invalid="!!error"
                :aria-describedby="error ? 'entry-error' : undefined"
                :disabled="busy"
              /></div
          ></template>
          <p v-if="error" id="entry-error" class="field-error" role="alert">{{ error }}</p>
          <button type="submit" class="button primary entry-submit" :disabled="busy">
            <span v-if="busy" class="spinner"></span
            >{{
              busy
                ? opened
                  ? '正在打开档案'
                  : '正在验证'
                : mode === 'invite'
                  ? '打开项目档案'
                  : '登录工作空间'
            }}<AppIcon v-if="!busy" name="folder" :size="18" />
          </button>
        </form>
        <p v-if="mode === 'invite'" class="entry-privacy">
          <AppIcon name="lock" :size="14" />邀请码仅可兑换一次，访问时长由邀请人设置。
        </p>
        <div class="demo-guide">
          <span>静态演示</span>
          <p v-if="mode === 'invite'">
            使用 <button @click="code = 'OPEN2026'">OPEN2026</button> 体验 2 小时，<button
              @click="code = 'SHORT60'"
            >
              SHORT60
            </button>
            体验 60 秒到期。
          </p>
          <p v-else>
            账号
            <button @click="fillAdmin">admin / demo2026</button>
          </p>
        </div>
        <RouterLink v-if="hasSession" to="/projects" class="resume-session"
          >继续上一次访问 <AppIcon name="next" :size="15"
        /></RouterLink>
      </div>
    </section>
    <footer class="entry-footer">
      <span>设计与开发 / {{ content.site.name }}</span
      ><span>认真做过的，值得被看见。</span>
    </footer>
  </div>
</template>

<style scoped>
/* 输入只反馈状态，不改变尺寸、位置或文字间距。 */
.entry-form-area {
  align-items: flex-start;
}
.entry-form-inner {
  margin-top: clamp(20px, 5vh, 60px);
}
.entry-control {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 52px;
  padding: 0 15px;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  background: #fff;
  color: #94a3ba;
  font-size: 14px;
  transition: border-color 140ms ease-out;
}
.entry-control:hover {
  border-color: #b8c6df;
}
.entry-control:focus-within {
  border-color: #7591d2;
  color: #6b83b3;
}
.entry-control input,
.entry-control input:hover,
.entry-control input:focus,
.entry-control input:focus-visible {
  flex: 1;
  min-width: 0;
  width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  outline: none;
  box-shadow: none;
  font-size: inherit;
  line-height: 1.5;
  color: #34445e;
  caret-color: #345cff;
  transition: none;
}
.entry-control:has(input:disabled) {
  background: #f5f7fb;
  color: #adb8c9;
}
.entry-control.is-invalid,
.entry-control.is-invalid:focus-within {
  border-color: #c98c96;
  color: #b67c86;
}
@media (max-width: 600px) {
  .entry-form-inner {
    margin-top: 0;
  }
  .entry-control {
    font-size: 16px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .entry-control {
    transition: none;
  }
}
</style>
