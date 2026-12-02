// 静态演示适配层；接入服务端后替换。不把浏览器生成的令牌视为安全凭证。
export function readSession(token) {
  try {
    if (!token?.startsWith('preview.')) return null
    const payload = JSON.parse(atob(token.slice(8)))
    if (!['admin', 'visitor'].includes(payload.role) || !Number.isFinite(payload.expiresAt))
      return null
    return payload
  } catch {
    return null
  }
}
export function createPreviewToken(role, durationSeconds) {
  return `preview.${btoa(JSON.stringify({ role, expiresAt: Date.now() + durationSeconds * 1000, id: globalThis.crypto.randomUUID() }))}`
}
export function validSession(token) {
  const session = readSession(token)
  return session && session.expiresAt > Date.now() ? session : null
}
