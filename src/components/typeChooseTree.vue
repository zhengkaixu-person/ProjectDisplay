<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  label: { type: String, default: '分类' },
  placeholder: { type: String, default: '请选择分类' },
})
const emit = defineEmits(['update:modelValue', 'update:options', 'change'])
const panelId = useId()
const root = ref(null)
const trigger = ref(null)
const columnsElement = ref(null)
const nameInput = ref(null)
const opened = ref(false)
const browsing = ref([])
const addingAt = ref(null)
const newName = ref('')
const error = ref('')

function findPath(nodes, id, ancestors = []) {
  for (const node of nodes) {
    const path = [...ancestors, node]
    if (node.id === id) return path
    const found = findPath(node.children || [], id, path)
    if (found.length) return found
  }
  return []
}
const selectedPath = computed(() => findPath(props.options, props.modelValue))
const selectedLabel = computed(() => selectedPath.value.map((node) => node.name).join(' / '))
const columns = computed(() => {
  const result = [{ parent: null, nodes: props.options }]
  let nodes = props.options
  for (const id of browsing.value) {
    const node = nodes.find((item) => item.id === id)
    if (!node) break
    nodes = node.children || []
    result.push({ parent: node, nodes })
  }
  return result
})
function close(restoreFocus = false) {
  opened.value = false
  addingAt.value = null
  error.value = ''
  if (restoreFocus) trigger.value?.focus()
}
function toggle() {
  if (opened.value) return close()
  browsing.value = selectedPath.value.map((node) => node.id)
  opened.value = true
}
async function browse(node, level) {
  browsing.value = [...browsing.value.slice(0, level), node.id]
  addingAt.value = null
  error.value = ''
  await nextTick()
  columnsElement.value?.scrollTo({ left: columnsElement.value.scrollWidth })
}
function choose(node) {
  const path = findPath(props.options, node.id)
  emit('update:modelValue', node.id)
  emit('change', path)
  close(true)
}
async function startAdd(level) {
  addingAt.value = level
  newName.value = ''
  error.value = ''
  await nextTick()
  nameInput.value?.[0]?.focus()
}
function addCategory(level) {
  const name = newName.value.trim()
  if (!name) {
    error.value = '请输入分类名称'
    return
  }
  if (columns.value[level].nodes.some((node) => node.name === name)) {
    error.value = '当前层级已存在同名分类'
    return
  }
  const node = { id: crypto.randomUUID(), name, children: [] }
  const parentId = columns.value[level].parent?.id
  function insert(nodes) {
    return nodes.map((item) => ({
      ...item,
      children:
        item.id === parentId ? [...(item.children || []), node] : insert(item.children || []),
    }))
  }
  const updated = parentId ? insert(props.options) : [...props.options, node]
  emit('update:options', updated)
  emit('update:modelValue', node.id)
  emit('change', findPath(updated, node.id))
  close(true)
}
function outside(event) {
  if (!root.value?.contains(event.target)) close()
}
watch(
  () => props.modelValue,
  () => {
    if (!opened.value) browsing.value = selectedPath.value.map((node) => node.id)
  },
)
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <div ref="root" class="type-choose-tree" @keydown.esc.stop.prevent="close(true)">
    <span :id="`${panelId}-label`" class="type-label">{{ label }}</span>
    <button
      ref="trigger"
      class="type-trigger"
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="opened"
      :aria-controls="panelId"
      :aria-labelledby="`${panelId}-label ${panelId}-value`"
      @click="toggle"
      @keydown.down.prevent="!opened && toggle()"
    >
      <span :id="`${panelId}-value`" :class="{ placeholder: !selectedLabel }">{{
        selectedLabel || placeholder
      }}</span>
      <svg
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden="true"
        :class="{ rotated: opened }"
      >
        <path d="m4 6 4 4 4-4" />
      </svg>
    </button>
    <div v-if="opened" :id="panelId" class="type-panel" role="dialog" :aria-label="`选择${label}`">
      <div class="type-panel-heading">
        <strong>选择分类</strong><span>展开层级后，点击“选用”确认</span>
      </div>
      <div ref="columnsElement" class="type-columns">
        <section
          v-for="(column, level) in columns"
          :key="column.parent?.id || 'root'"
          class="type-column"
          :aria-label="column.parent ? `${column.parent.name}的子分类` : '一级分类'"
        >
          <div class="column-title">
            {{ column.parent?.name || '全部分类' }}<small>{{ column.nodes.length }}</small>
          </div>
          <ul class="type-nodes">
            <li
              v-for="node in column.nodes"
              :key="node.id"
              :class="{ browsing: browsing[level] === node.id, selected: modelValue === node.id }"
            >
              <button
                type="button"
                class="node-browse"
                :aria-label="`展开${node.name}`"
                :aria-pressed="browsing[level] === node.id"
                @click="browse(node, level)"
              >
                <span class="node-name">{{ node.name }}</span
                ><span class="node-arrow" aria-hidden="true">›</span>
              </button>
              <button
                type="button"
                class="node-select"
                :aria-label="`选用${node.name}`"
                @click="choose(node)"
              >
                {{ modelValue === node.id ? '已选' : '选用' }}
              </button>
            </li>
            <li v-if="!column.nodes.length" class="type-empty">暂无子分类，可在下方添加</li>
          </ul>
          <div v-if="addingAt === level" class="type-add-form">
            <input
              ref="nameInput"
              v-model="newName"
              maxlength="30"
              aria-label="新分类名称"
              placeholder="分类名称"
              :aria-invalid="!!error"
              @keydown.enter.stop.prevent="addCategory(level)"
            />
            <p v-if="error" role="alert">{{ error }}</p>
            <div>
              <button type="button" @click="addingAt = null">取消</button
              ><button type="button" class="add-confirm" @click="addCategory(level)">
                添加并选用
              </button>
            </div>
          </div>
          <button v-else type="button" class="type-add" @click="startAdd(level)">
            <span aria-hidden="true">＋</span>{{ column.parent ? '添加子分类' : '添加一级分类' }}
          </button>
        </section>
      </div>
      <div class="type-panel-footer">
        {{ selectedLabel ? `当前：${selectedLabel}` : '支持选择任意层级的分类' }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.type-choose-tree {
  position: relative;
  min-width: 0;
  font-size: 12px;
  color: var(--muted);
}
.type-label {
  display: block;
  margin-bottom: 8px;
}
.type-trigger {
  width: 100%;
  min-height: 47px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid #d5dff5;
  border-radius: 8px;
  background: white;
  padding: 12px 14px;
  text-align: left;
  color: var(--ink);
  font-size: 13px;
}
.type-trigger > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.type-trigger svg {
  flex-shrink: 0;
  fill: none;
  stroke: var(--muted);
  stroke-width: 1.2;
  transition: transform 0.15s;
}
.type-trigger .rotated {
  transform: rotate(180deg);
}
.type-trigger .placeholder {
  color: var(--muted);
}
.type-trigger[aria-expanded='true'] {
  border-color: var(--blue);
}
.type-panel {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 30;
  width: max(100%, 660px);
  max-width: min(760px, calc(100vw - 56px));
  border: 1px solid var(--line);
  border-radius: 10px;
  background: white;
  box-shadow: 0 12px 36px #25354c14;
  overflow: hidden;
}
.type-panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--line);
}
.type-panel-heading strong {
  color: var(--ink);
  font-size: 13px;
}
.type-panel-heading > span {
  font-size: 11px;
}
.type-columns {
  display: flex;
  overflow-x: auto;
  overscroll-behavior-x: contain;
}
.type-column {
  flex: 1 0 205px;
  min-width: 0;
  padding: 10px;
  border-right: 1px solid var(--line);
}
.type-column:last-child {
  border-right: 0;
}
.column-title {
  display: flex;
  justify-content: space-between;
  padding: 4px 8px 10px;
}
.column-title small {
  color: #96a7c4;
}
.type-nodes {
  margin: 0;
  padding: 0;
  max-height: 230px;
  overflow-y: auto;
}
.type-nodes li {
  display: flex;
  align-items: center;
  border-radius: 6px;
  margin-bottom: 3px;
}
.type-nodes li.browsing {
  background: var(--wash);
}
.type-nodes li.selected {
  color: var(--blue);
}
.node-browse {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  padding: 9px 8px;
  text-align: left;
}
.node-name {
  flex: 1;
  overflow-wrap: anywhere;
}
.node-arrow {
  font-size: 17px;
  color: #96a7c4;
}
.node-select {
  flex-shrink: 0;
  margin-right: 6px;
  padding: 4px 7px;
  color: var(--blue);
  font-size: 11px;
}
.type-nodes li:hover {
  background: #f3f6fc;
}
.type-nodes li.type-empty {
  padding: 20px 8px;
  font-size: 11px;
}
.type-add {
  display: flex;
  align-items: center;
  gap: 5px;
  width: 100%;
  margin-top: 10px;
  padding: 9px 8px;
  border-top: 1px solid var(--line);
  text-align: left;
  color: var(--blue);
}
.type-add-form {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}
.type-add-form input {
  width: 100%;
  min-width: 0;
  height: 36px;
  padding: 6px 8px;
  font-size: 12px;
}
.type-add-form p {
  margin-top: 5px;
  color: #ca455a;
  font-size: 11px;
}
.type-add-form > div {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}
.type-add-form button {
  padding: 5px 7px;
}
.type-add-form .add-confirm {
  color: var(--blue);
  background: var(--wash);
  border-radius: 5px;
}
.type-panel-footer {
  padding: 10px 16px;
  border-top: 1px solid var(--line);
  font-size: 11px;
  background: #f8faff;
  overflow-wrap: anywhere;
}
button:focus-visible {
  outline: 2px solid var(--blue);
  outline-offset: 2px;
}
@media (max-width: 640px) {
  .type-panel {
    width: 100%;
    max-width: 100%;
  }
  .type-column {
    flex-basis: 190px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .type-trigger svg {
    transition: none;
  }
}
</style>
