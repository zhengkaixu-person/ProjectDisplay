# 模板基础能力使用说明

## 环境配置

项目根目录 `env.dev` 用于 `pnpm dev`，`env.prod` 用于 `pnpm build` 和 `pnpm preview`。文件中写 `BASE_URL=接口地址`，业务代码统一：

```js
import env from '@/config/env'
console.log(env.BASE_URL)
```

按用户要求保留无前导点的文件名，通过 Vite 配置读取并且只注入 BASE_URL；不是 Vite 默认的 `.env.*` 自动加载方式。配置修改后需重启开发服务或重新打包。不要在这些文件保存密钥。生产 `/api` 需要由 Nginx 等代理；开发当前指向 localhost:8082，后端需要放行跨域请求和 Authorization 头。

## 用户状态

```js
import { useUserStore } from '@/stores/userStore'
const userStore = useUserStore()
userStore.setUser({ userName: 'demo', userId: 1, token: '服务端返回的Token' })
userStore.setToken('新Token')
console.log(userStore.userName, userStore.isLoggedIn)
userStore.logout()
```

userName / token / userId 使用 sessionStorage 保存，刷新可恢复；不存密码。isLoggedIn 仅表示有 Token，不代表服务端已确认有效。收到本次所用 Token 的 401 会清理状态，不强行耦合登录路由。组件外 `useUserStore(pinia)`，pinia 从 `@/stores` 导入。

## Axios 请求

```js
import request from '@/request'

const list = await request.get('/projects', { page: 1, size: 20 })
const result = await request.post('/projects', { title: '笔记' })
await request.put('/projects/1', { title: '更新' })
await request.delete('/projects/1')

// 登录或公开接口不要携带上一个用户的 Token。
const login = await request.post(
  '/login',
  { username: 'demo', password: '输入的密码' },
  { withToken: false },
)
// 默认 ApiResponse.code=200 为成功，返回 data；可按接口约定调整。
const body = await request.get('/profile', {}, { unwrap: false })
const raw = await request.get('/profile', {}, { raw: true }) // AxiosResponse
await request.get('/other', {}, { successCodes: [0, 200] })
// 不检查业务 code，但仍检查 HTTP 状态；适用于 code 本来就是普通业务字段的接口。
await request.get('/plain', {}, { checkCode: false, unwrap: false })

const controller = new AbortController()
const pending = request.get('/slow', {}, { signal: controller.signal, timeout: 5000 })
controller.abort()
await pending.catch((error) => console.log(error.message, error.status, error.code))
```

默认 15 秒超时，自动从 userStore 读取最新 Token，添加 `Authorization: Bearer ...`。只存 Token 本体，不加 Bearer 前缀。默认返回完整 JSON 或统一响应体的 data；HTTP 错误、业务错误、超时和取消都会 reject，需要调用方 try/catch 展示。

## 上传与下载

```js
await request.upload('/upload', file, {
  fieldName: 'file',
  fields: { projectId: '123' },
  onUploadProgress: (event) => console.log(event.progress), // 0~1，浏览器可能无法计算总大小
})
await request.upload('/batchUpload', [file1, file2], { fieldName: 'files' })
// 复杂字段可自行创建 FormData 后传入 upload。

await request.download('/export', { filename: '报表.xlsx', params: { month: '2026-11' } })
await request.download('/export', { method: 'POST', data: { ids: [1, 2] } })
const blob = await request.download('/file', { save: false })
```

upload 是上传，download 是下载。浏览器自行填写 multipart boundary，不手动设置 Content-Type。两者默认超时 60 秒。下载优先使用传入文件名，否则读取 Content-Disposition；跨域要读取该响应头，服务端需 expose 该头。错误 JSON 不会直接保存为文件。请求配置遵循 Axios，例如 withCredentials、headers、signal。

## 工具函数

```js
import {
  isEmpty,
  isEmail,
  isMobile,
  isInteger,
  isNumber,
  isChinese,
  isUrl,
  isUserName,
  isPassword,
  isIdCard,
  validateFields,
  validateFile,
  getFileExtension,
  fileToBase64,
  base64ToBlob,
  base64ToFile,
  imageToBase64,
  base64ToImage,
  base64ToImageFile,
  compressImage,
  debounce,
  throttle,
  formatBytes,
  formatDate,
} from '@/utils'

const { valid, errors } = validateFields(form, {
  email: [
    { required: true, message: '请填写邮箱' },
    { validator: isEmail, message: '邮箱格式错误' },
  ],
})
const error = validateFile(file, {
  maxSize: 5 * 1024 * 1024,
  types: ['image/*'],
  extensions: ['png', 'jpg'],
})
const dataUrl = await imageToBase64(file)
const uploadableFile = base64ToImageFile(dataUrl, 'avatar.png')
const imageElement = await base64ToImage(dataUrl)
const smallBlob = await compressImage(file, {
  maxWidth: 1000,
  maxHeight: 1000,
  quality: 0.8,
  type: 'image/jpeg',
})
const saveLater = debounce(() => {}, 500)
saveLater.cancel()
```

- Base64 入参为带 `data:image/...;base64,` 前缀的 Data URL。`base64ToImage` 返回已加载的 DOM 图片；用于上传的 File 使用 `base64ToImageFile`。
- 图片工具支持常见光栅格式，不执行 SVG；压缩动画图会得到静态帧，压缩后不保证文件一定更小。JPEG 转换透明区域填白。
- isMobile 为大陆手机号基础格式；身份证函数仅校验 18 位日期及校验码，不核验身份真实有效性；用户名默认字母开头、允许字母数字下划线、3~24 位；密码默认至少 8 字符且含字母数字、不超过 72 个 UTF-8 字节。可按后端实际规则替换。
- validateFields 为同步校验；节流默认立即执行且不补尾调用，防抖延迟执行且支持 cancel。工具中没有强制业务弹窗。
