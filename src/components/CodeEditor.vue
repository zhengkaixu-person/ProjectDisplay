<script setup>
import { computed } from 'vue'
const props = defineProps({
  modelValue: String,
  markers: { type: Array, default: () => [] },
  activeLine: Number,
  editable: Boolean,
})
const emit = defineEmits(['update:modelValue', 'select'])
const lines = computed(() => (props.modelValue || '').split('\n'))
function highlight(line) {
  // 每个 token 都先转义后着色，代码内容不会作为 HTML 执行。
  const escape = (value) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  return (
    line
      .split(
        /(\/\/.*$|'[^']*'|"[^"]*"|\b(?:async|function|const|await|return|if|throw|new|string|true|null)\b|\b\d+\b)/g,
      )
      .map((value) => {
        const style = value.startsWith('//')
          ? 'comment'
          : /^['"]/.test(value)
            ? 'string'
            : /^(async|function|const|await|return|if|throw|new|string|true|null)$/.test(value)
              ? 'keyword'
              : /^\d+$/.test(value)
                ? 'number'
                : ''
        return style ? `<span class="syntax-${style}">${escape(value)}</span>` : escape(value)
      })
      .join('') || ' '
  )
}
function tab(event) {
  const input = event.target,
    start = input.selectionStart,
    end = input.selectionEnd
  emit('update:modelValue', props.modelValue.slice(0, start) + '  ' + props.modelValue.slice(end))
  requestAnimationFrame(() => {
    input.selectionStart = input.selectionEnd = start + 2
  })
}
</script>
<template>
  <div class="code-editor" :class="{ editable }">
    <div v-if="editable" class="editable-code">
      <div class="editor-gutter">
        <span v-for="(_, i) in lines" :key="i">{{ i + 1 }}</span>
      </div>
      <textarea
        :value="modelValue"
        spellcheck="false"
        aria-label="编辑示例代码"
        @input="emit('update:modelValue', $event.target.value)"
        @keydown.tab.prevent="tab"
      />
    </div>
    <div v-else class="code-lines" tabindex="0" aria-label="代码区域，可左右滚动">
      <div
        v-for="(line, i) in lines"
        :key="i"
        class="code-line"
        :class="{
          highlighted: activeLine === i + 1,
          marked: markers.some((m) => m.line === i + 1),
        }"
      >
        <button
          v-if="markers.some((m) => m.line === i + 1)"
          class="code-line-number marker-button"
          :aria-label="`查看第 ${i + 1} 行注解`"
          @click="emit('select', i + 1)"
        >
          <i></i>{{ i + 1 }}</button
        ><span v-else class="code-line-number">{{ i + 1 }}</span
        ><code v-html="highlight(line)"></code>
      </div>
    </div>
  </div>
</template>
