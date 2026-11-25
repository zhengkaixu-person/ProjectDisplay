import axios from 'axios'
import env from '../config/env'
import { pinia } from '../stores'
import { useUserStore } from '../stores/userStore'

export class RequestError extends Error {
  constructor(message, { status = 0, code, data, cause } = {}) {
    super(message, { cause })
    this.name = 'RequestError'
    Object.assign(this, { status, code, data })
  }
}
const client = axios.create({ baseURL: env.BASE_URL, timeout: 15000, withCredentials: false })
function clearExpired(config) {
  const user = useUserStore(pinia)
  if (config.withToken !== false && config._token && user.token === config._token) user.logout()
}
async function decode(data) {
  if (data instanceof Blob && /json/i.test(data.type)) {
    try {
      return JSON.parse(await data.text())
    } catch {
      throw new RequestError('文件接口返回了无效的 JSON')
    }
  }
  return data
}
client.interceptors.request.use((config) => {
  const origin = globalThis.location?.origin || 'http://localhost',
    base = new URL(config.baseURL || '/', origin)
  if (new URL(config.url, base).origin !== base.origin)
    throw new RequestError('禁止向其他来源发送 API 请求')
  const user = useUserStore(pinia)
  config._token = user.token
  if (config.withToken !== false && user.token && !config.headers.has('Authorization'))
    config.headers.set('Authorization', `Bearer ${user.token}`)
  if (config.data instanceof FormData) config.headers.delete('Content-Type')
  return config
})
client.interceptors.response.use(
  async (response) => {
    const data = await decode(response.data),
      config = response.config
    const wrapped = data && typeof data === 'object' && Object.hasOwn(data, 'code')
    if (wrapped && Number(data.code) === 401) clearExpired(config)
    if (
      wrapped &&
      config.checkCode !== false &&
      !(config.successCodes || [200]).includes(Number(data.code))
    )
      throw new RequestError(data.message || '操作失败', {
        status: response.status,
        code: data.code,
        data,
      })
    if (config.raw) return { ...response, data }
    return wrapped && config.unwrap !== false ? data.data : data
  },
  async (error) => {
    if (error instanceof RequestError) throw error
    const response = error.response
    if (response?.status === 401) clearExpired(error.config || {})
    const data = response ? await decode(response.data) : undefined
    let message =
      data?.message ||
      (response ? `HTTP ${response.status} 请求失败` : '网络连接失败，请检查网络及跨域配置')
    if (axios.isCancel(error)) message = '请求已取消'
    else if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
      message = '请求超时，请稍后重试'
    throw new RequestError(message, {
      status: response?.status,
      code: data?.code ?? error.code,
      data,
      cause: error,
    })
  },
)

/** 支持 request('/path', options) 和 request({url,method,data,params})。 */
function request(url, options = {}) {
  return client.request(typeof url === 'string' ? { ...options, url } : url)
}
request.get = (url, params, options = {}) => request(url, { ...options, method: 'GET', params })
request.post = (url, data, options = {}) => request(url, { ...options, method: 'POST', data })
request.put = (url, data, options = {}) => request(url, { ...options, method: 'PUT', data })
request.patch = (url, data, options = {}) => request(url, { ...options, method: 'PATCH', data })
request.delete = (url, data, options = {}) => request(url, { ...options, method: 'DELETE', data })
request.upload = (url, files, options = {}) => {
  const form = files instanceof FormData ? files : new FormData()
  if (!(files instanceof FormData)) {
    for (const file of Array.isArray(files) ? files : [files]) {
      if (!(file instanceof Blob)) throw new TypeError('上传内容必须为 File 或 Blob')
      form.append(options.fieldName || 'file', file, file.name || 'upload.bin')
    }
    for (const [key, value] of Object.entries(options.fields || {}))
      if (value != null) form.append(key, String(value))
  }
  return request(url, { timeout: 60000, ...options, method: 'POST', data: form })
}
request.download = async (url, options = {}) => {
  const response = await request(url, {
    timeout: 60000,
    ...options,
    responseType: 'blob',
    raw: true,
  })
  const blob = response.data
  if (!(blob instanceof Blob))
    throw new RequestError('服务器未返回文件，请检查下载接口', { data: blob })
  const disposition = response.headers['content-disposition'] || ''
  let filename = options.filename || 'download'
  if (!options.filename) {
    const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition),
      plain = /filename="([^"]+)"|filename=([^;]+)/i.exec(disposition)
    try {
      filename = encoded ? decodeURIComponent(encoded[1]) : plain?.[1] || plain?.[2] || filename
    } catch {
      /* 使用默认文件名。 */
    }
  }
  filename =
    Array.from(filename.replace(/[\\/<>:"|?*]/g, '_'), (char) =>
      char.charCodeAt(0) < 32 ? '_' : char,
    )
      .join('')
      .trim() || 'download'
  if (options.save !== false) {
    const objectUrl = URL.createObjectURL(blob),
      anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filename
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }
  return blob
}
export default request
