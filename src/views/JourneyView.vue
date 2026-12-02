<script setup>
import { computed, ref } from 'vue'
import { usePortfolioStore } from '@/stores/portfolio'
import AppIcon from '@/components/AppIcon.vue'
const content = usePortfolioStore(),
  year = ref('全部')
const years = computed(() =>
  [...new Set(content.projects.filter((p) => p.status === '已发布').map((p) => p.year))]
    .sort()
    .reverse(),
)
const projects = computed(() =>
  content.projects
    .filter((p) => p.status === '已发布' && (year.value === '全部' || p.year === year.value))
    .sort((a, b) => b.period.localeCompare(a.period)),
)
</script>
<template>
  <div class="journey-page page-width">
    <div class="page-heading">
      <div>
        <h1>项目经历</h1>
        <p>把时间放回项目里，看见每一次积累。</p>
      </div>
      <label class="select-field"
        >按年份查看<select v-model="year">
          <option>全部</option>
          <option v-for="item in years" :key="item">{{ item }}</option>
        </select></label
      >
    </div>
    <div class="journey-intro">
      <span class="journey-glyph">↳</span>
      <p>有些想法，始于一张草图。<br />有些经验，藏在改过很多次的细节里。</p>
      <span>持续探索中</span>
    </div>
    <div class="timeline">
      <RouterLink
        v-for="project in projects"
        :key="project.id"
        :to="`/projects/${project.id}`"
        class="timeline-item"
        ><div class="timeline-date">
          {{ project.period.split(' — ')[0] }}<span>{{ project.year }}</span>
        </div>
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <span>{{ project.role }}</span>
          <h2>{{ project.name }}</h2>
          <p>{{ project.contribution }}</p>
          <div class="tag-list">
            <span v-for="tag in project.stack" :key="tag">{{ tag }}</span>
          </div>
        </div>
        <AppIcon name="next" :size="22"
      /></RouterLink>
    </div>
  </div>
</template>
