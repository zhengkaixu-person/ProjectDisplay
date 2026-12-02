<script setup>
import { ref } from 'vue'
import ProjectArtwork from './ProjectArtwork.vue'
defineProps({ opened: Boolean })
const pose = ref({})
function move(event) {
  if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = event.currentTarget.getBoundingClientRect()
  pose.value = {
    '--rx': `${-(event.clientY - box.top - box.height / 2) / 45}deg`,
    '--ry': `${(event.clientX - box.left - box.width / 2) / 45}deg`,
  }
}
</script>
<template>
  <div
    class="archive-scene"
    :class="{ opened }"
    :style="pose"
    @pointermove="move"
    @pointerleave="pose = {}"
  >
    <div class="archive-object">
      <div class="folder-shadow"></div>
      <div class="folder-back"><span>Kix的项目档案</span></div>
      <div class="archive-sheet sheet-code">
        <div class="sheet-caption">invite.service.ts <span>代码笔记</span></div>
        <pre><em>// 从界面，到实现。</em>
async function create() {
  const idea = await explore()
  return build(idea)
}</pre>
      </div>
      <div class="archive-sheet sheet-project"><ProjectArtwork kind="workspace" compact /></div>
      <div class="archive-sheet sheet-phone"><ProjectArtwork kind="shiwu" compact /></div>
      <div class="folder-front">
        <div class="folder-tab"></div>
        <div class="folder-front-content">
          <span>Kix</span>
          <h2>项目档案</h2>
          <p>页面、代码，以及实现的过程。</p>
          <div><i></i><span>精选作品 / 2025—2026</span></div>
        </div>
        <div class="folder-seam"></div>
      </div>
    </div>
  </div>
</template>
