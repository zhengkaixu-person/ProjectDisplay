// 仅 BASE_URL 由 vite.config.js 注入，不能在前端配置 API 密钥。
export const env = Object.freeze({ BASE_URL: import.meta.env.VITE_BASE_URL })
export default env
