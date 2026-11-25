// 基础格式校验不代表邮箱、手机号或身份真实存在；业务规则仍由后端校验。
export const isEmpty = (value) =>
  value == null ||
  (typeof value === 'string' && !value.trim()) ||
  (Array.isArray(value) && !value.length)
export const isEmail = (value) =>
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
export const isMobile = (value) => typeof value === 'string' && /^1[3-9]\d{9}$/.test(value)
export const isInteger = (value) =>
  typeof value === 'number'
    ? Number.isSafeInteger(value)
    : typeof value === 'string' && /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value))
export const isNumber = (value) =>
  (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) &&
  Number.isFinite(Number(value))
export const isChinese = (value) =>
  typeof value === 'string' && /^[\u3400-\u4dbf\u4e00-\u9fff]+$/.test(value)
export function isUrl(value, protocols = ['http:', 'https:']) {
  try {
    const url = new URL(value)
    return protocols.includes(url.protocol) && !!url.hostname
  } catch {
    return false
  }
}
export const isUserName = (value, min = 3, max = 24) =>
  typeof value === 'string' &&
  value.length >= min &&
  value.length <= max &&
  /^[a-zA-Z][a-zA-Z\d_]*$/.test(value)
export const isPassword = (value, min = 8, maxBytes = 72) =>
  typeof value === 'string' &&
  value.length >= min &&
  new TextEncoder().encode(value).length <= maxBytes &&
  /[a-zA-Z]/.test(value) &&
  /\d/.test(value)
export function isIdCard(value) {
  if (typeof value !== 'string' || !/^[1-9]\d{16}[\dXx]$/.test(value)) return false
  const y = Number(value.slice(6, 10)),
    m = Number(value.slice(10, 12)),
    d = Number(value.slice(12, 14))
  const date = new Date(Date.UTC(y, m - 1, d))
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d ||
    date > new Date()
  )
    return false
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const sum = weights.reduce((total, weight, i) => total + Number(value[i]) * weight, 0)
  return '10X98765432'[sum % 11] === value[17].toUpperCase()
}
/** 同步表单规则校验，返回 {valid, errors}，每字段保留首条错误。 */
export function validateFields(data, rules) {
  const errors = {}
  for (const [field, items] of Object.entries(rules)) {
    for (const rule of items) {
      if (rule.required && isEmpty(data[field])) {
        errors[field] = rule.message || '不能为空'
        break
      }
      if (!isEmpty(data[field]) && rule.validator && !rule.validator(data[field], data)) {
        errors[field] = rule.message || '格式不正确'
        break
      }
    }
  }
  return { valid: Object.keys(errors).length === 0, errors }
}
