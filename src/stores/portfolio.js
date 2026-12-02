import { defineStore } from 'pinia'
import { ref } from 'vue'
import { initialProjects, initialNotes } from '@/data/projects'
export const usePortfolioStore = defineStore('portfolio', () => {
  const projects = ref(structuredClone(initialProjects)),
    notes = ref(structuredClone(initialNotes))
  const noteCategories = ref([
    {
      id: 'backend',
      name: '后端开发',
      children: [
        { id: 'access', name: '访问控制', children: [] },
        { id: 'cache', name: '缓存策略', children: [] },
        { id: 'api', name: '接口设计', children: [] },
      ],
    },
    { id: 'frontend', name: '前端开发', children: [] },
  ])
  const invitations = ref([
    {
      id: 'starter',
      code: 'OPEN2026',
      label: '作品交流',
      duration: 7200,
      deadline: Date.now() + 30 * 86400000,
      usedAt: null,
    },
    {
      id: 'short',
      code: 'SHORT60',
      label: '到期体验',
      duration: 60,
      deadline: Date.now() + 30 * 86400000,
      usedAt: null,
    },
  ])
  const site = ref({
    name: 'Kix',
    title: '项目档案',
    intro: '从页面到实现，把做过的项目展开看。',
    email: 'hello@example.com',
    motion: true,
  })
  const toast = ref('')
  let toastTimer
  function notify(message) {
    toast.value = message
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (toast.value = ''), 3200)
  }
  function redeem(value) {
    const invitation = invitations.value.find((item) => item.code === value.trim().toUpperCase())
    if (!invitation) throw new Error('没有找到这个邀请码，请检查后重试。')
    if (invitation.usedAt) throw new Error('这个邀请码已使用，请联系我获取新的邀请码。')
    if (invitation.deadline <= Date.now()) throw new Error('邀请码已过期，请联系我获取新的邀请码。')
    invitation.usedAt = Date.now()
    return invitation
  }
  function saveProject(project) {
    const index = projects.value.findIndex((p) => p.id === project.id)
    if (index < 0) projects.value.unshift(project)
    else projects.value[index] = project
  }
  return { projects, notes, noteCategories, invitations, site, toast, notify, redeem, saveProject }
})
