<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { usePortfolioStore } from '@/stores/portfolio'
import { useUserStore } from '@/stores'
import { validSession } from '@/services/access'
import DevicePreview from '@/components/DevicePreview.vue'
import AppIcon from '@/components/AppIcon.vue'
const route = useRoute(),
  content = usePortfolioStore(),
  user = useUserStore()
const project = computed(() =>
  content.projects.find(
    (p) =>
      p.id === route.params.id &&
      (p.status === '已发布' || validSession(user.token)?.role === 'admin'),
  ),
)
const mode = ref(project.value?.platform === '移动端' ? 'phone' : 'pc')
const nextProject = computed(() => {
  const all = content.projects.filter((p) => p.status === '已发布')
  return all[(all.findIndex((p) => p.id === project.value?.id) + 1) % all.length]
})
const externalLink = computed(() => {
  try {
    const link = new URL(project.value?.preview, location.origin)
    return ['http:', 'https:'].includes(link.protocol) ? link.href : ''
  } catch {
    return ''
  }
})
</script>
<template>
  <div v-if="project" class="project-page page-width">
    <RouterLink to="/projects" class="back-link"
      ><AppIcon name="back" :size="16" />全部项目<span>/ {{ project.category }}</span></RouterLink
    >
    <header class="project-detail-heading">
      <div>
        <span class="project-type"
          >{{ project.category }}<span>{{ project.year }}</span></span
        >
        <h1>{{ project.name }}</h1>
        <p>{{ project.subtitle }}</p>
      </div>
      <a
        v-if="externalLink"
        :href="externalLink"
        target="_blank"
        rel="noopener noreferrer"
        class="button secondary"
        >独立窗口体验<AppIcon name="expand" :size="17"
      /></a>
    </header>
    <DevicePreview :project="project" :mode="mode" @mode="mode = $event" />
    <section class="project-story">
      <aside>
        <div>
          <span>项目时间</span>
          <p>{{ project.period }}</p>
        </div>
        <div>
          <span>我的角色</span>
          <p>{{ project.role }}</p>
        </div>
        <div>
          <span>使用的技术</span>
          <div class="tag-list">
            <span v-for="tag in project.stack" :key="tag">{{ tag }}</span>
          </div>
        </div>
      </aside>
      <article>
        <section>
          <h2>关于这个项目</h2>
          <p>{{ project.description }}</p>
        </section>
        <section>
          <h2>我负责的部分</h2>
          <p>{{ project.contribution }}</p>
        </section>
        <section>
          <h2>一些值得留意的细节</h2>
          <ul class="detail-highlights">
            <li v-for="item in project.highlights" :key="item">
              <AppIcon name="check" :size="17" />{{ item }}
            </li>
          </ul>
        </section>
      </article>
    </section>
    <RouterLink
      v-if="nextProject && nextProject.id !== project.id"
      :to="`/projects/${nextProject.id}`"
      class="next-project"
      ><span
        >再看一个项目<strong>{{ nextProject.name }}</strong></span
      ><AppIcon name="next" :size="27"
    /></RouterLink>
  </div>
  <div v-else class="empty-state page-width">
    <AppIcon name="folder" :size="40" />
    <h1>这个项目还没有公开</h1>
    <p>可以回到作品集，看看其他项目。</p>
    <RouterLink to="/projects" class="button primary">返回作品集</RouterLink>
  </div>
</template>
