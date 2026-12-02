<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import ProjectArtwork from './ProjectArtwork.vue'
const props = defineProps({
  project: { type: Object, required: true },
  mode: { type: String, default: 'pc' },
})
const emit = defineEmits(['mode'])
const host = ref(null),
  width = ref(800),
  loaded = ref(false),
  unavailable = ref(false),
  reloadKey = ref(0),
  enlarged = ref(false)
const targetWidth = computed(() => (props.mode === 'phone' ? 390 : 1280))
const frameWidth = computed(() =>
  props.mode === 'phone'
    ? Math.min(width.value - 40, 300)
    : Math.max(200, Math.min(width.value - 64, enlarged.value ? 1050 : 1600)),
)
// 缩放以视口内部宽度为准，扣除设备外壳，防止右侧内容被裁掉。
const scale = computed(() => (frameWidth.value - 18) / targetWidth.value)
const source = computed(() =>
  props.mode === 'phone' ? props.project.mobile || props.project.preview : props.project.preview,
)
const safeSource = computed(() => {
  try {
    const url = new URL(source.value, location.origin)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
})
const isPhone = computed(() => props.mode === 'phone')
let observer, timer
function start() {
  loaded.value = false
  unavailable.value = false
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (!loaded.value) unavailable.value = true
  }, 12000)
}
function refresh() {
  reloadKey.value++
  start()
}
function onLoad() {
  loaded.value = true
  clearTimeout(timer)
}
function escape(event) {
  if (event.key === 'Escape') enlarged.value = false
}
watch(source, start)
onMounted(() => {
  observer = new ResizeObserver((entries) => (width.value = entries[0].contentRect.width))
  observer.observe(host.value)
  start()
  document.addEventListener('keydown', escape)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  clearTimeout(timer)
  document.removeEventListener('keydown', escape)
})
</script>
<template>
  <div
    ref="host"
    class="device-preview"
    :class="[project.color, { enlarged, 'phone-mode': isPhone }]"
  >
    <div class="preview-toolbar">
      <div class="device-toggle" aria-label="预览设备">
        <button :class="{ active: !isPhone }" @click="emit('mode', 'pc')">
          <AppIcon name="monitor" :size="17" /><span>PC 预览</span></button
        ><button v-if="project.mobile" :class="{ active: isPhone }" @click="emit('mode', 'phone')">
          <AppIcon name="phone" :size="17" /><span>移动端</span>
        </button>
      </div>
      <div class="preview-tools">
        <button class="icon-button" aria-label="重新加载预览" @click="refresh">
          <AppIcon name="refresh" :size="17" /></button
        ><button
          class="icon-button"
          :aria-label="enlarged ? '收起预览' : '放大预览'"
          @click="enlarged = !enlarged"
        >
          <AppIcon :name="enlarged ? 'close' : 'expand'" :size="18" />
        </button>
      </div>
    </div>
    <div class="device-stage">
      <div
        class="device-body"
        :class="isPhone ? 'phone-device' : 'desktop-device'"
        :style="{ width: frameWidth + 'px' }"
      >
        <div v-if="!isPhone" class="browser-bar">
          <span class="browser-dots"><i></i><i></i><i></i></span
          ><span class="browser-location"
            ><AppIcon name="lock" :size="10" />{{ project.name }} / 在线体验</span
          ><span class="browser-tab">+</span>
        </div>
        <div v-else class="phone-camera"></div>
        <div class="device-viewport" :style="{ height: (isPhone ? 780 : 790) * scale + 'px' }">
          <iframe
            v-if="safeSource && !unavailable"
            :key="reloadKey"
            :src="safeSource"
            :title="project.name + (isPhone ? '手机预览' : '桌面预览')"
            :style="{
              width: targetWidth + 'px',
              height: (isPhone ? 780 : 790) + 'px',
              transform: `scale(${scale})`,
            }"
            sandbox="allow-scripts allow-forms"
            referrerpolicy="no-referrer"
            @load="onLoad"
            @error="unavailable = true"
          />
          <div v-if="!safeSource || unavailable" class="preview-fallback">
            <ProjectArtwork :kind="project.id" />
            <div>
              <h3>在线预览暂不可用</h3>
              <p>你仍然可以查看项目画面与说明。</p>
              <button class="button secondary" @click="refresh">重新加载</button>
            </div>
          </div>
          <div v-else-if="!loaded" class="preview-loading">
            <span class="spinner"></span>正在打开项目
          </div>
        </div>
        <div v-if="isPhone" class="phone-home"></div>
      </div>
      <template v-if="!isPhone"
        ><div class="monitor-neck"></div>
        <div class="monitor-base"></div
      ></template>
    </div>
    <div class="preview-caption">
      <span><i></i>可以直接操作里面的页面</span
      ><span>{{ targetWidth }} × {{ isPhone ? '780' : '790' }} 视口</span>
    </div>
  </div>
</template>
