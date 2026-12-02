<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, toRaw, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePortfolioStore } from '@/stores/portfolio'
import { useUserStore } from '@/stores'
import AppIcon from '@/components/AppIcon.vue'
import ProjectArtwork from '@/components/ProjectArtwork.vue'
import CodeEditor from '@/components/CodeEditor.vue'
import TypeChooseTree from '@/components/typeChooseTree.vue'
const route = useRoute(),
  router = useRouter(),
  content = usePortfolioStore(),
  user = useUserStore()
const sections = [
  { id: 'overview', label: '工作概览', icon: 'grid' },
  { id: 'projects', label: '项目内容', icon: 'folder' },
  { id: 'code', label: '代码与标记', icon: 'code' },
  { id: 'invites', label: '邀请码管理', icon: 'ticket' },
  { id: 'media', label: '素材管理', icon: 'image' },
  { id: 'settings', label: '站点设置', icon: 'settings' },
]
const section = computed(() =>
  sections.some((s) => s.id === route.params.section) ? route.params.section : 'overview',
)
const title = computed(() => sections.find((s) => s.id === section.value)?.label)
const editing = ref(false),
  query = ref(''),
  formError = ref(''),
  confirmDelete = ref(null),
  mobileNav = ref(false)
const form = reactive({}),
  noteIndex = ref(0),
  noteForm = reactive({}),
  inviteForm = reactive({ label: '', minutes: 120, days: 7 }),
  settings = reactive({ ...content.site })
const assetInput = ref(null),
  coverInput = ref(null),
  mediaProject = ref(null),
  uploads = ref([])
const projectList = computed(() => content.projects.filter((p) => p.name.includes(query.value)))
const projectPage = ref(1)
const projectPageSize = ref(5)
const projectPageCount = computed(() =>
  Math.max(1, Math.ceil(projectList.value.length / projectPageSize.value)),
)
const pagedProjects = computed(() => {
  const start = (projectPage.value - 1) * projectPageSize.value
  return projectList.value.slice(start, start + projectPageSize.value)
})
const projectPageNumbers = computed(() => {
  const start = Math.max(1, Math.min(projectPage.value - 2, projectPageCount.value - 4))
  return Array.from({ length: Math.min(5, projectPageCount.value) }, (_, i) => start + i)
})
const projectFormTitle = computed(() =>
  content.projects.some((project) => project.id === form.id) ? '编辑项目' : '新增项目',
)
watch(
  [query, projectPageSize],
  () => {
    projectPage.value = 1
  },
  { flush: 'sync' },
)
watch(
  projectPageCount,
  (count) => {
    projectPage.value = Math.min(projectPage.value, count)
  },
  { flush: 'sync' },
)
const stats = computed(() => [
  {
    label: '已发布项目',
    value: content.projects.filter((p) => p.status === '已发布').length,
    hint: '访客可见',
    icon: 'folder',
  },
  { label: '代码笔记', value: content.notes.length, hint: '附带关键行注解', icon: 'code' },
  {
    label: '可用邀请码',
    value: content.invitations.filter((i) => !i.usedAt && i.deadline > Date.now()).length,
    hint: '等待兑换',
    icon: 'ticket',
  },
])
const clone = (value) => structuredClone(toRaw(value))
async function openProject(project) {
  await router.push('/admin/projects')
  editProject(project)
}
function editProject(project) {
  Object.assign(
    form,
    project
      ? clone(project)
      : {
          id: crypto.randomUUID(),
          name: '',
          subtitle: '',
          category: '管理系统',
          platform: 'PC + 移动端',
          year: '2026',
          period: '2026.11',
          role: '独立开发',
          stack: [],
          color: 'blue',
          status: '草稿',
          description: '',
          contribution: '',
          highlights: [],
          preview: '/demos/project.html?kind=workspace',
          mobile: '',
          featured: false,
          cover: '',
        },
  )
  form.stackText = form.stack.join(' / ')
  form.highlightsText = form.highlights.join('\n')
  editing.value = true
  formError.value = ''
}
function validLink(value) {
  if (!value) return true
  try {
    return ['http:', 'https:'].includes(new URL(value, location.origin).protocol)
  } catch {
    return false
  }
}
function saveProject(status) {
  if (!form.name.trim()) {
    formError.value = '请填写项目名称。'
    return
  }
  if (!validLink(form.preview) || !validLink(form.mobile)) {
    formError.value = '演示链接需要使用 HTTP、HTTPS 或站内路径。'
    return
  }
  if (status === '已发布' && !form.preview) {
    formError.value = '发布前请填写演示链接。'
    return
  }
  const project = clone(form)
  project.stack = form.stackText
    .split(/[\/，,]/)
    .map((s) => s.trim())
    .filter(Boolean)
  project.highlights = form.highlightsText.split('\n').filter(Boolean)
  project.status = status
  delete project.stackText
  delete project.highlightsText
  content.saveProject(project)
  editing.value = false
  content.notify(status === '已发布' ? '项目已发布' : '草稿已保存')
}
function loadNote() {
  Object.assign(noteForm, clone(content.notes[noteIndex.value]))
  noteForm.categoryId =
    content.notes[noteIndex.value].categoryId || findNoteCategoryId(noteForm.category)
}
function findNoteCategoryId(name, nodes = content.noteCategories) {
  for (const node of nodes) {
    if (node.name === name) return node.id
    const id = findNoteCategoryId(name, node.children || [])
    if (id) return id
  }
  return ''
}
function changeNoteCategory(path) {
  noteForm.category = path.map((node) => node.name).join(' / ')
}
loadNote()
watch(noteIndex, loadNote)
watch(section, () => {
  editing.value = false
  mobileNav.value = false
  formError.value = ''
})
function saveNote() {
  if (!noteForm.name.trim() || !noteForm.file.trim()) {
    content.notify('请填写笔记标题和文件名')
    return
  }
  if (!noteForm.categoryId) {
    content.notify('请选择笔记分类')
    return
  }
  if (
    noteForm.markers.some(
      (m) =>
        !Number.isInteger(Number(m.line)) ||
        m.line < 1 ||
        m.line > noteForm.code.split('\n').length ||
        !m.title.trim(),
    )
  ) {
    content.notify('标记行号需要在代码范围内，且标题不能为空')
    return
  }
  content.notes[noteIndex.value] = clone(noteForm)
  content.notify('代码与注解已保存')
}
function addNote() {
  const note = {
    id: crypto.randomUUID(),
    name: '新的代码笔记',
    category: '接口设计',
    categoryId: 'api',
    file: 'example.ts',
    language: 'TypeScript',
    summary: '',
    stack: [],
    code: '// 在这里整理你的实现\n',
    markers: [],
    response: { status: 200, data: {} },
  }
  content.notes.push(note)
  noteIndex.value = content.notes.length - 1
}
function createInvite() {
  if (
    !inviteForm.label.trim() ||
    !Number.isFinite(inviteForm.minutes) ||
    inviteForm.minutes < 1 ||
    inviteForm.minutes > 43200 ||
    !Number.isFinite(inviteForm.days) ||
    inviteForm.days < 1 ||
    inviteForm.days > 365
  ) {
    content.notify('填写备注；访问时长为 1—43200 分钟，兑换期限为 1—365 天')
    return
  }
  content.invitations.unshift({
    id: crypto.randomUUID(),
    code: crypto.randomUUID().slice(0, 8).toUpperCase(),
    label: inviteForm.label.trim(),
    duration: Math.round(inviteForm.minutes * 60),
    deadline: Date.now() + inviteForm.days * 86400000,
    usedAt: null,
  })
  content.notify('邀请码已生成')
  inviteForm.label = ''
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value)
    content.notify('邀请码已复制')
  } catch {
    content.notify('复制未成功，请手动选择邀请码复制')
  }
}
function deleteProject() {
  content.projects = content.projects.filter((p) => p.id !== confirmDelete.value.id)
  confirmDelete.value = null
  content.notify('项目已删除')
}
function saveSettings() {
  if (!settings.name.trim() || !settings.title.trim()) {
    content.notify('请填写展示名称和站点名称')
    return
  }
  Object.assign(content.site, settings)
  content.notify('站点设置已保存')
}
function fileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return
  if (
    !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  ) {
    content.notify('请选择 5 MB 以内的 PNG、JPG、WebP 或 GIF 图片')
    event.target.value = ''
    return
  }
  const url = URL.createObjectURL(file)
  uploads.value.push({ id: crypto.randomUUID(), name: file.name, url })
  if (editing.value) form.cover = url
  else if (mediaProject.value) {
    mediaProject.value.cover = url
    mediaProject.value = null
  }
  content.notify('图片已添加到当前预览')
  event.target.value = ''
}
function replaceCover(project) {
  mediaProject.value = project
  assetInput.value.click()
}
function revokeInvite(invite) {
  invite.deadline = 0
  content.notify('邀请码已撤销')
}
function uploadAsset() {
  mediaProject.value = null
  assetInput.value.click()
}
function removeUpload(asset) {
  if (content.projects.some((p) => p.cover === asset.url) || form.cover === asset.url) {
    content.notify('图片仍被项目引用，请先替换封面')
    return
  }
  URL.revokeObjectURL(asset.url)
  uploads.value = uploads.value.filter((a) => a.id !== asset.id)
}
function logout() {
  user.logout()
  router.push('/')
}
const dialog = ref(null)
let previousFocus
watch(confirmDelete, async (value) => {
  if (value) {
    previousFocus = document.activeElement
    await nextTick()
    dialog.value?.querySelector('button')?.focus()
  } else previousFocus?.focus()
})
function escape(event) {
  if (event.key === 'Escape') {
    confirmDelete.value = null
    mobileNav.value = false
  }
  if (event.key === 'Tab' && confirmDelete.value && dialog.value) {
    const buttons = dialog.value.querySelectorAll('button')
    const first = buttons[0],
      last = buttons[buttons.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}
document.addEventListener('keydown', escape)
onBeforeUnmount(() => {
  document.removeEventListener('keydown', escape)
})
</script>
<template>
  <div class="admin-layout">
    <aside class="admin-sidebar" :class="{ 'mobile-open': mobileNav }">
      <RouterLink to="/projects" class="brand"
        ><span class="brand-symbol"><i></i><i></i><i></i></span>Kix / 工作空间</RouterLink
      >
      <div class="admin-profile">
        <div class="profile-avatar">旭</div>
        <div>
          <b>{{ content.site.name }}</b
          ><span>管理员</span>
        </div>
      </div>
      <nav aria-label="后台导航">
        <RouterLink
          v-for="item in sections"
          :key="item.id"
          :to="`/admin/${item.id}`"
          :class="{ active: section === item.id }"
          ><AppIcon :name="item.icon" :size="19" />{{ item.label }}<i v-if="section === item.id"></i
        ></RouterLink>
      </nav>
      <div class="admin-sidebar-bottom">
        <RouterLink to="/projects"><AppIcon name="monitor" :size="18" />查看作品展厅</RouterLink
        ><button @click="logout"><AppIcon name="logout" :size="18" />退出登录</button>
      </div>
    </aside>
    <div class="admin-main">
      <header class="admin-topbar">
        <div>
          <button
            class="icon-button mobile-menu"
            aria-label="展开管理导航"
            @click="mobileNav = !mobileNav"
          >
            <AppIcon :name="mobileNav ? 'close' : 'menu'" /></button
          ><span
            >工作空间
            <span class="muted"
              >/ {{ title }}{{ editing ? ` / ${projectFormTitle}` : '' }}</span
            ></span
          >
        </div>
        <span class="preview-badge">静态预览 · 修改刷新后恢复</span>
      </header>
      <div class="admin-content">
        <div class="admin-heading">
          <div>
            <h1>{{ editing ? projectFormTitle : title }}</h1>
            <p>
              {{
                {
                  overview: '把新的进展，放进你的项目档案。',
                  projects: '整理作品内容、设备预览与发布状态。',
                  code: '记录实现，也讲清楚关键的几行。',
                  invites: '由你决定，谁能看、可以看多久。',
                  media: '维护项目封面与上传的图片。',
                  settings: '设置这个空间的名字、介绍和交互偏好。',
                }[section]
              }}
            </p>
          </div>
          <button
            v-if="section === 'projects' && !editing"
            class="button primary"
            @click="editProject()"
          >
            <AppIcon name="plus" :size="18" />新建项目</button
          ><button v-if="section === 'code'" class="button secondary" @click="addNote">
            <AppIcon name="plus" :size="17" />新建笔记</button
          ><button v-if="editing" class="button quiet" @click="editing = false">返回列表</button>
        </div>
        <template v-if="section === 'overview'"
          ><section class="admin-welcome">
            <div>
              <span>欢迎回来，{{ content.site.name }}。</span>
              <h2>值得记录的东西，<br />又多了一点。</h2>
              <button class="button primary" @click="router.push('/admin/projects')">
                整理我的项目<AppIcon name="folder" :size="17" />
              </button>
            </div>
            <div class="welcome-folder">
              <i></i><i></i>
              <div><AppIcon name="folder" :size="58" /><span>项目档案</span></div>
            </div>
          </section>
          <div class="admin-stats">
            <div v-for="stat in stats" :key="stat.label">
              <span>{{ stat.label }}<AppIcon :name="stat.icon" :size="20" /></span
              ><strong>{{ String(stat.value).padStart(2, '0') }}</strong
              ><small>{{ stat.hint }}</small>
            </div>
          </div>
          <section class="admin-panel">
            <div class="panel-heading">
              <h2>最近的项目</h2>
              <RouterLink to="/admin/projects" class="text-button">全部项目</RouterLink>
            </div>
            <div
              v-for="project in content.projects.slice(0, 3)"
              :key="project.id"
              class="recent-project"
            >
              <div class="recent-thumbnail" :class="project.color">
                <AppIcon :name="project.platform === '移动端' ? 'phone' : 'monitor'" :size="24" />
              </div>
              <div>
                <b>{{ project.name }}</b
                ><span>{{ project.category }} / {{ project.year }}</span>
              </div>
              <span class="status-tag" :class="{ draft: project.status === '草稿' }">{{
                project.status
              }}</span
              ><button
                class="icon-button"
                :aria-label="`编辑${project.name}`"
                @click="openProject(project)"
              >
                <AppIcon name="edit" :size="18" />
              </button>
            </div></section
        ></template>
        <template v-if="section === 'projects'"
          ><template v-if="!editing"
            ><label class="search-field admin-search"
              ><AppIcon name="search" :size="17" /><input
                v-model="query"
                placeholder="搜索项目名称"
                aria-label="搜索项目名称"
            /></label>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>项目名称</th>
                    <th>平台</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="project in pagedProjects" :key="project.id">
                    <td>
                      <strong>{{ project.name }}</strong
                      ><small>{{ project.stack.join(' / ') }}</small>
                    </td>
                    <td>{{ project.platform }}</td>
                    <td>
                      <span class="status-tag" :class="{ draft: project.status === '草稿' }">{{
                        project.status
                      }}</span>
                    </td>
                    <td>
                      <div class="table-actions">
                        <button @click="editProject(project)">编辑</button
                        ><RouterLink :to="`/projects/${project.id}`">预览</RouterLink
                        ><button class="danger-text" @click="confirmDelete = project">删除</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-if="!projectList.length" class="empty-state">
                <p>没有找到项目，可以新建一份档案。</p>
              </div>
            </div>
            <nav class="project-pagination" aria-label="项目列表分页">
              <div class="pagination-summary" aria-live="polite">
                共 {{ projectList.length }} 个项目
                <span v-if="projectList.length">
                  · 当前 {{ (projectPage - 1) * projectPageSize + 1 }}–{{
                    Math.min(projectPage * projectPageSize, projectList.length)
                  }}
                  条
                </span>
              </div>
              <div class="pagination-controls">
                <label
                  >每页
                  <select v-model.number="projectPageSize" aria-label="每页项目数量">
                    <option :value="5">5 条</option>
                    <option :value="10">10 条</option>
                    <option :value="20">20 条</option>
                  </select>
                </label>
                <button type="button" :disabled="projectPage === 1" @click="projectPage--">
                  上一页
                </button>
                <button
                  v-for="page in projectPageNumbers"
                  :key="page"
                  type="button"
                  :aria-label="`第 ${page} 页`"
                  :aria-current="projectPage === page ? 'page' : undefined"
                  @click="projectPage = page"
                >
                  {{ page }}
                </button>
                <button
                  type="button"
                  :disabled="projectPage === projectPageCount"
                  @click="projectPage++"
                >
                  下一页
                </button>
              </div>
            </nav></template
          >
          <form v-else class="project-edit-form" @submit.prevent="saveProject('已发布')">
            <section class="admin-panel">
              <h2>项目资料</h2>
              <div class="form-grid">
                <label
                  >项目名称<input
                    v-model="form.name"
                    maxlength="60"
                    required
                    placeholder="给项目起个名字" /></label
                ><label
                  >一句话介绍<input
                    v-model="form.subtitle"
                    maxlength="120"
                    placeholder="这个项目解决了什么问题" /></label
                ><label
                  >项目分类<select v-model="form.category">
                    <option
                      v-for="c in ['管理系统', '移动应用', '数据可视化', '内容网站']"
                      :key="c"
                    >
                      {{ c }}
                    </option>
                  </select></label
                ><label
                  >展示平台<select v-model="form.platform">
                    <option>PC + 移动端</option>
                    <option>PC</option>
                    <option>移动端</option>
                  </select></label
                ><label>项目年份<input v-model="form.year" required maxlength="4" /></label
                ><label
                  >项目时间<input v-model="form.period" placeholder="2026.08 — 2026.10" /></label
                ><label>我的角色<input v-model="form.role" /></label
                ><label
                  >技术栈<input
                    v-model="form.stackText"
                    placeholder="Vue 3 / TypeScript / Pinia" /></label
                ><label class="full-width"
                  >项目背景<textarea v-model="form.description" rows="3" /></label
                ><label class="full-width"
                  >我负责的部分<textarea v-model="form.contribution" rows="3" /></label
                ><label class="full-width"
                  >项目亮点<span class="field-hint">每行一条</span
                  ><textarea v-model="form.highlightsText" rows="3" />
                </label>
              </div>
            </section>
            <section class="admin-panel">
              <h2>设备预览与封面</h2>
              <div class="form-grid">
                <label
                  >PC 演示链接<input
                    v-model="form.preview"
                    placeholder="https:// 或站内路径" /></label
                ><label
                  >移动端演示链接<input
                    v-model="form.mobile"
                    placeholder="留空则不展示手机切换" /></label
                ><label
                  >封面配色<select v-model="form.color">
                    <option value="blue">雾蓝</option>
                    <option value="sage">鼠尾草绿</option>
                    <option value="violet">浅藤紫</option>
                    <option value="sand">岩砂色</option>
                  </select></label
                >
                <div>
                  <span class="field-label">封面图片</span
                  ><button type="button" class="button secondary" @click="coverInput.click()">
                    <AppIcon name="image" :size="17" />{{
                      form.cover ? '替换图片' : '选择图片'
                    }}</button
                  ><input
                    ref="coverInput"
                    hidden
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    @change="fileChange"
                  /><img
                    v-if="form.cover"
                    :src="form.cover"
                    class="upload-thumbnail"
                    alt="当前封面"
                  />
                </div>
              </div>
            </section>
            <p v-if="formError" class="field-error" role="alert">{{ formError }}</p>
            <div class="form-actions">
              <span>仅保存在当前页面，刷新后恢复。</span
              ><button type="button" class="button secondary" @click="saveProject('草稿')">
                保存草稿</button
              ><button type="submit" class="button primary">发布项目</button>
            </div>
          </form></template
        >
        <template v-if="section === 'code'"
          ><div class="admin-note-selector">
            <label
              >选择笔记<select v-model="noteIndex">
                <option v-for="(note, i) in content.notes" :key="note.id" :value="i">
                  {{ note.name }}
                </option>
              </select></label
            >
          </div>
          <section class="admin-panel">
            <div class="form-grid">
              <label>笔记标题<input v-model="noteForm.name" /></label
              ><label>文件名<input v-model="noteForm.file" /></label>
              <TypeChooseTree
                v-model="noteForm.categoryId"
                v-model:options="content.noteCategories"
                @change="changeNoteCategory"
              />
              <label>摘要<input v-model="noteForm.summary" /></label>
            </div>
          </section>
          <div class="admin-code-grid">
            <section class="admin-panel code-admin-panel">
              <div class="panel-heading">
                <h2>源代码</h2>
                <span>TypeScript</span>
              </div>
              <CodeEditor v-model="noteForm.code" editable />
            </section>
            <section class="admin-panel marker-admin">
              <div class="panel-heading">
                <h2>讲解标记</h2>
                <button
                  class="icon-button"
                  aria-label="新增标记"
                  @click="noteForm.markers.push({ line: 1, title: '', body: '' })"
                >
                  <AppIcon name="plus" />
                </button>
              </div>
              <div v-for="(marker, index) in noteForm.markers" :key="index" class="marker-edit">
                <div>
                  <label
                    >行号<input
                      v-model.number="marker.line"
                      type="number"
                      min="1"
                      :max="noteForm.code.split('\n').length" /></label
                  ><button
                    class="icon-button danger-text"
                    aria-label="删除标记"
                    @click="noteForm.markers.splice(index, 1)"
                  >
                    <AppIcon name="trash" :size="17" />
                  </button>
                </div>
                <label>讲解标题<input v-model="marker.title" /></label
                ><label>说明<textarea v-model="marker.body" rows="3" /></label>
              </div>
              <p v-if="!noteForm.markers.length" class="muted">
                添加一个行号标记，把关键实现展开讲讲。
              </p>
            </section>
          </div>
          <div class="form-actions">
            <span>修改会同步到前台代码笔记。</span
            ><button class="button primary" @click="saveNote">保存代码与注解</button>
          </div></template
        >
        <template v-if="section === 'invites'"
          ><section class="admin-panel invite-generator">
            <div>
              <h2>创建一份邀请</h2>
              <p>兑换期限与兑换后的访问时长，分别设置。</p>
            </div>
            <form @submit.prevent="createInvite">
              <label
                >邀请备注<input
                  v-model="inviteForm.label"
                  required
                  placeholder="例如：项目交流"
                  maxlength="50" /></label
              ><label
                >访问时长（分钟）<input
                  v-model.number="inviteForm.minutes"
                  type="number"
                  min="1"
                  max="43200"
                  required /></label
              ><label
                >可在几天内兑换<input
                  v-model.number="inviteForm.days"
                  type="number"
                  min="1"
                  max="365"
                  required /></label
              ><button class="button primary"><AppIcon name="plus" :size="17" />生成邀请码</button>
            </form>
          </section>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>邀请码 / 备注</th>
                  <th>访问时长</th>
                  <th>兑换截止</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="invite in content.invitations" :key="invite.id">
                  <td>
                    <strong class="invite-code">{{ invite.code }}</strong
                    ><small>{{ invite.label }}</small>
                  </td>
                  <td>{{ Math.round(invite.duration / 60) }} 分钟</td>
                  <td>{{ new Date(invite.deadline).toLocaleDateString('zh-CN') }}</td>
                  <td>
                    <span
                      class="status-tag"
                      :class="{ draft: invite.usedAt || invite.deadline < Date.now() }"
                      >{{
                        invite.usedAt
                          ? '已兑换'
                          : invite.deadline < Date.now()
                            ? '已撤销'
                            : '待兑换'
                      }}</span
                    >
                  </td>
                  <td>
                    <div class="table-actions">
                      <button @click="copy(invite.code)">复制</button
                      ><button
                        v-if="!invite.usedAt && invite.deadline > Date.now()"
                        class="danger-text"
                        @click="revokeInvite(invite)"
                      >
                        撤销
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="admin-footnote">
            当前为静态数据演示，邀请码的一次性消费与撤销仅在本页面运行期间生效。
          </p></template
        >
        <template v-if="section === 'media'"
          ><input
            ref="assetInput"
            hidden
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            @change="fileChange"
          />
          <div class="media-upload">
            <AppIcon name="image" :size="30" />
            <div>
              <h2>给项目换一张合适的封面</h2>
              <p>PNG、JPG、WebP 或 GIF，最大 5 MB。</p>
            </div>
            <button class="button primary" @click="uploadAsset">上传图片</button>
          </div>
          <div class="media-grid">
            <article v-for="project in content.projects" :key="project.id">
              <div class="media-cover" :class="project.color">
                <img v-if="project.cover" :src="project.cover" :alt="project.name" /><ProjectArtwork
                  v-else
                  :kind="project.id"
                  compact
                />
              </div>
              <h3>{{ project.name }}</h3>
              <p>{{ project.cover ? '自定义封面' : '内置项目插画' }} / 项目封面</p>
              <button class="text-button" @click="replaceCover(project)">替换图片</button>
            </article>
            <article v-for="asset in uploads" :key="asset.id">
              <div class="media-cover"><img :src="asset.url" :alt="asset.name" /></div>
              <h3>{{ asset.name }}</h3>
              <p>本次上传</p>
              <button class="text-button danger-text" @click="removeUpload(asset)">移除素材</button>
            </article>
          </div></template
        >
        <template v-if="section === 'settings'"
          ><form @submit.prevent="saveSettings">
            <section class="admin-panel">
              <h2>空间资料</h2>
              <div class="form-grid">
                <label>展示名称<input v-model="settings.name" required maxlength="20" /></label
                ><label>站点名称<input v-model="settings.title" required maxlength="30" /></label
                ><label class="full-width"
                  >首页介绍<textarea
                    v-model="settings.intro"
                    rows="3"
                    required
                    maxlength="100"
                  /></label
                ><label class="full-width"
                  >联系邮箱<input v-model="settings.email" type="email"
                /></label>
              </div>
            </section>
            <section class="admin-panel preference-panel">
              <div>
                <h2>交互与动效</h2>
                <p>立体档案、设备切换与页面过渡。系统的减少动态效果偏好始终优先。</p>
              </div>
              <button
                class="switch"
                type="button"
                role="switch"
                :aria-checked="settings.motion"
                aria-label="启用交互动效"
                :class="{ on: settings.motion }"
                @click="settings.motion = !settings.motion"
              >
                <span></span>
              </button>
            </section>
            <div class="form-actions">
              <span>修改会同步到前台展示。</span
              ><button class="button primary">保存站点设置</button>
            </div>
          </form></template
        >
      </div>
    </div>
    <Teleport to="body"
      ><div v-if="confirmDelete" class="dialog-backdrop" @click.self="confirmDelete = null">
        <section
          ref="dialog"
          class="confirm-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <AppIcon name="trash" :size="30" />
          <h2 id="delete-title">删除「{{ confirmDelete.name }}」？</h2>
          <p>当前演示中的项目将被移除，刷新页面后恢复。</p>
          <div>
            <button class="button secondary" autofocus @click="confirmDelete = null">
              保留项目</button
            ><button class="button danger" @click="deleteProject">删除项目</button>
          </div>
        </section>
      </div></Teleport
    >
  </div>
</template>

<style scoped>
.project-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px 0;
  color: var(--muted);
  font-size: 13px;
}
.pagination-controls,
.pagination-controls label {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pagination-controls {
  flex-wrap: wrap;
}
.pagination-controls label {
  flex: 0 0 auto;
  white-space: nowrap;
  margin-right: 8px;
}
.pagination-controls select {
  width: auto;
  flex: 0 0 auto;
}
.pagination-controls button,
.pagination-controls select {
  min-width: 36px;
  min-height: 36px;
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: white;
  color: var(--ink);
  font: inherit;
}
.pagination-controls button:not(:disabled):hover {
  border-color: var(--blue);
  color: var(--blue);
}
.pagination-controls button[aria-current='page'] {
  background: var(--blue);
  border-color: var(--blue);
  color: white;
}
.pagination-controls button:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}
</style>
