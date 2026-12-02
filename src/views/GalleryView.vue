<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePortfolioStore } from '@/stores/portfolio'
import ArchiveFolder from '@/components/ArchiveFolder.vue'
import ProjectArtwork from '@/components/ProjectArtwork.vue'
import AppIcon from '@/components/AppIcon.vue'
const content = usePortfolioStore(),
  route = useRoute(),
  router = useRouter()
const search = ref(''),
  view = ref('grid')
const categories = ['全部', '管理系统', '移动应用', '数据可视化', '内容网站']
const category = computed(() => (categories.includes(route.query.type) ? route.query.type : '全部'))
const projects = computed(() =>
  content.projects.filter(
    (p) =>
      p.status === '已发布' &&
      (category.value === '全部' || p.category === category.value) &&
      `${p.name}${p.stack.join('')}${p.subtitle}`
        .toLowerCase()
        .includes(search.value.toLowerCase()),
  ),
)
function filter(value) {
  router.replace({ query: value === '全部' ? {} : { type: value } })
}
function resetFilters() {
  search.value = ''
  filter('全部')
}
function browse() {
  document.getElementById('project-list').scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>
<template>
  <div class="gallery-page page-width">
    <section class="gallery-hero">
      <div class="gallery-intro">
        <p class="intro-author"><span class="author-avatar">旭</span>Kix的项目档案</p>
        <h1>{{ content.site.intro }}</h1>
        <p>交互细节、代码实现与开发过程。<br />把想法落地的痕迹，整理在这里。</p>
        <div class="hero-actions">
          <button class="button primary" @click="browse">
            浏览前端项目<AppIcon name="grid" :size="17" /></button
          ><RouterLink to="/code" class="button quiet"
            >翻翻代码笔记<AppIcon name="code" :size="18"
          /></RouterLink>
        </div>
        <div class="hero-footnote">
          <span class="stacked-sheets"><i></i><i></i><i></i></span
          ><span
            >{{ content.projects.filter((p) => p.status === '已发布').length }} 个项目 ·
            {{ content.notes.length }} 篇代码笔记</span
          >
        </div>
      </div>
      <div class="gallery-folder">
        <ArchiveFolder /><span class="folder-caption">让作品，自己讲故事。</span>
      </div>
    </section>
    <section id="project-list" class="projects-section">
      <div class="section-heading">
        <div>
          <h2>
            做过的项目<span class="count-label">{{ projects.length }}</span>
          </h2>
          <p>选一个项目，打开它的工作现场。</p>
        </div>
        <div class="view-switch">
          <button
            :class="{ selected: view === 'grid' }"
            aria-label="网格视图"
            @click="view = 'grid'"
          >
            <AppIcon name="grid" :size="17" /></button
          ><button
            :class="{ selected: view === 'list' }"
            aria-label="列表视图"
            @click="view = 'list'"
          >
            <AppIcon name="menu" :size="18" />
          </button>
        </div>
      </div>
      <div class="project-toolbar">
        <div class="filter-tabs" aria-label="项目分类">
          <button
            v-for="item in categories"
            :key="item"
            :class="{ active: category === item }"
            :aria-pressed="category === item"
            @click="filter(item)"
          >
            {{ item }}
          </button>
        </div>
        <label class="search-field"
          ><AppIcon name="search" :size="17" /><input
            v-model="search"
            type="search"
            aria-label="搜索项目"
            placeholder="找一个项目"
        /></label>
      </div>
      <TransitionGroup
        name="project"
        tag="div"
        class="project-grid"
        :class="{ 'list-view': view === 'list' }"
        ><RouterLink
          v-for="project in projects"
          :key="project.id"
          :to="`/projects/${project.id}`"
          class="project-card"
          :class="project.color"
          ><div class="project-cover">
            <img
              v-if="project.cover"
              :src="project.cover"
              :alt="project.name + '封面'"
            /><ProjectArtwork v-else :kind="project.id" /><span class="project-open"
              ><AppIcon name="expand" :size="19" />打开项目</span
            ><span class="cover-platform"
              ><AppIcon :name="project.platform === '移动端' ? 'phone' : 'monitor'" :size="14" />{{
                project.platform
              }}</span
            >
          </div>
          <div class="project-card-info">
            <div class="project-card-title">
              <h3>{{ project.name }}</h3>
              <span>{{ project.year }}</span>
            </div>
            <p>{{ project.subtitle }}</p>
            <div class="project-card-meta">
              <span>{{ project.category }}</span
              ><span>{{ project.stack.slice(0, 2).join(' / ') }}</span>
            </div>
          </div></RouterLink
        ></TransitionGroup
      >
      <div v-if="!projects.length" class="empty-state">
        <AppIcon name="search" :size="32" />
        <h3>没有找到这个项目</h3>
        <p>试试其他关键词，或者查看全部项目。</p>
        <button class="button secondary" @click="resetFilters">查看全部项目</button>
      </div>
    </section>
    <section class="code-teaser">
      <div class="teaser-symbol"><AppIcon name="code" :size="36" /><span>{ }</span></div>
      <div>
        <h2>页面之外，还有一些实现细节。</h2>
        <p>权限、缓存、接口设计。把关键的几行，单独拿出来讲。</p>
      </div>
      <RouterLink to="/code" class="button secondary"
        >打开代码笔记<AppIcon name="code" :size="18"
      /></RouterLink>
    </section>
  </div>
</template>
