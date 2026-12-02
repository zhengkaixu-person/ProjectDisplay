<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePortfolioStore } from '@/stores/portfolio'
import CodeEditor from '@/components/CodeEditor.vue'
import AppIcon from '@/components/AppIcon.vue'
const content = usePortfolioStore(),
  route = useRoute(),
  router = useRouter()
const selected = computed(
  () => content.notes.find((n) => n.id === route.params.id) || content.notes[0],
)
const code = ref(selected.value.code),
  activeLine = ref(selected.value.markers[0]?.line),
  editing = ref(false),
  running = ref(false),
  output = ref(''),
  mobileTab = ref('code'),
  category = ref('全部')
const notes = computed(() =>
  content.notes.filter((n) => category.value === '全部' || n.category === category.value),
)
const categories = computed(() => ['全部', ...new Set(content.notes.map((note) => note.category))])
const activeMarker = computed(() => selected.value.markers.find((m) => m.line === activeLine.value))
let timer
watch(selected, (note) => {
  code.value = note.code
  activeLine.value = note.markers[0]?.line
  editing.value = false
  output.value = ''
  clearTimeout(timer)
  running.value = false
})
function run() {
  running.value = true
  output.value = ''
  mobileTab.value = 'response'
  timer = setTimeout(() => {
    output.value = JSON.stringify(selected.value.response, null, 2)
    running.value = false
  }, 650)
}
async function copy() {
  try {
    await navigator.clipboard.writeText(code.value)
    content.notify('代码已复制')
  } catch {
    content.notify('复制未成功，请选中代码手动复制')
  }
}
function reset() {
  code.value = selected.value.code
  editing.value = false
  output.value = ''
  content.notify('已恢复原始代码')
}
function selectMarker(line) {
  activeLine.value = line
  mobileTab.value = 'code'
}
onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
  <div class="code-page page-width">
    <div class="page-heading">
      <div>
        <h1>代码笔记</h1>
        <p>每段实现，都有一个需要解决的问题。</p>
      </div>
      <span class="code-heading-note"
        ><AppIcon name="code" :size="20" />把关键的几行，展开讲讲。</span
      >
    </div>
    <div class="filter-tabs code-filters" aria-label="代码分类">
      <button
        v-for="type in categories"
        :key="type"
        :class="{ active: category === type }"
        @click="category = type"
      >
        {{ type }}
      </button>
    </div>
    <div class="code-workbench">
      <aside class="note-sidebar">
        <button
          v-for="note in notes"
          :key="note.id"
          :class="{ active: selected.id === note.id }"
          @click="router.push(`/code/${note.id}`)"
        >
          <span><AppIcon name="code" :size="17" />{{ note.category }}</span
          ><strong>{{ note.name }}</strong
          ><small>{{ note.file }}</small>
        </button>
      </aside>
      <section class="note-main">
        <header class="note-intro">
          <span>{{ selected.category }}</span>
          <h2>{{ selected.name }}</h2>
          <p>{{ selected.summary }}</p>
        </header>
        <div class="mobile-code-tabs">
          <button :class="{ active: mobileTab === 'code' }" @click="mobileTab = 'code'">代码</button
          ><button :class="{ active: mobileTab === 'response' }" @click="mobileTab = 'response'">
            控制台响应
          </button>
        </div>
        <div class="code-split">
          <div class="code-panel" :class="{ 'mobile-hidden': mobileTab !== 'code' }">
            <div class="panel-bar">
              <span><i class="file-icon">TS</i>{{ selected.file }}</span>
              <div>
                <button
                  class="icon-button"
                  :aria-label="editing ? '结束临时编辑' : '临时编辑代码'"
                  :class="{ active: editing }"
                  @click="editing = !editing"
                >
                  <AppIcon name="edit" :size="16" /></button
                ><button class="icon-button" aria-label="复制代码" @click="copy">
                  <AppIcon name="copy" :size="16" />
                </button>
              </div>
            </div>
            <CodeEditor
              v-model="code"
              :markers="selected.markers"
              :active-line="activeLine"
              :editable="editing"
              @select="activeLine = $event"
            />
            <div class="editor-bottom">
              <span>{{ editing ? '临时编辑，不会保存到项目' : '点击行号旁的蓝点，查看讲解' }}</span
              ><button v-if="editing" class="text-button" @click="reset">恢复原始代码</button>
            </div>
          </div>
          <div class="console-panel" :class="{ 'mobile-hidden': mobileTab !== 'response' }">
            <div class="panel-bar">
              <span>控制台响应</span><span v-if="output" class="response-status">200 OK</span>
            </div>
            <div class="console-content">
              <div v-if="running" class="console-empty">
                <span class="spinner"></span>
                <p>正在读取示例响应</p>
              </div>
              <pre v-else-if="output" class="response-json">{{ output }}</pre>
              <div v-else class="console-empty">
                <AppIcon name="play" :size="30" />
                <h3>看看它会返回什么</h3>
                <p>选择一个片段，查看对应的请求结果。</p>
              </div>
            </div>
            <div class="console-footer">
              <p>预设响应，不会执行或上传编辑的代码。</p>
              <button class="button primary" :disabled="running" @click="run">
                <AppIcon name="play" :size="15" />{{ running ? '读取中' : '查看示例响应' }}
              </button>
            </div>
          </div>
        </div>
        <div class="code-annotations">
          <div class="annotation-tabs">
            <button
              v-for="marker in selected.markers"
              :key="marker.line"
              :class="{ active: activeLine === marker.line }"
              @click="selectMarker(marker.line)"
            >
              L{{ marker.line }}<span>{{ marker.title }}</span>
            </button>
          </div>
          <Transition name="annotation" mode="out-in"
            ><div v-if="activeMarker" :key="activeMarker.line" class="annotation-body">
              <span class="annotation-line">第 {{ activeMarker.line }} 行</span>
              <h3>{{ activeMarker.title }}</h3>
              <p>{{ activeMarker.body }}</p>
            </div></Transition
          >
        </div>
      </section>
    </div>
  </div>
</template>
