export const getFileExtension = (name) =>
  String(name)
    .split(/[\\/]/)
    .pop()
    .match(/\.([^.]+)$/)?.[1]
    .toLowerCase() || ''
export function validateFile(
  file,
  { maxSize = 10 * 1024 * 1024, types = [], extensions = [] } = {},
) {
  if (!(file instanceof Blob) || !file.size) return '请选择非空文件'
  if (file.size > maxSize) return '文件大小超过限制'
  if (
    types.length &&
    !types.some((type) =>
      type.endsWith('/*') ? file.type.startsWith(type.slice(0, -1)) : file.type === type,
    )
  )
    return '文件类型不支持'
  if (
    extensions.length &&
    !extensions.map((v) => v.replace(/^\./, '').toLowerCase()).includes(getFileExtension(file.name))
  )
    return '文件扩展名不支持'
  return ''
}
export function fileToBase64(file) {
  if (!(file instanceof Blob)) return Promise.reject(new TypeError('需要传入 File 或 Blob'))
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error || new Error('文件读取失败'))
    reader.onabort = () => reject(new Error('文件读取已取消'))
    reader.readAsDataURL(file)
  })
}
export function base64ToBlob(dataUrl) {
  const match = /^data:([^;,]+);base64,([\s\S]*)$/.exec(dataUrl)
  if (!match) throw new TypeError('请传入包含 data:MIME;base64, 前缀的 Data URL')
  let binary
  try {
    binary = atob(match[2].replace(/\s/g, ''))
  } catch {
    throw new TypeError('Base64 内容不合法')
  }
  return new Blob([Uint8Array.from(binary, (character) => character.charCodeAt(0))], {
    type: match[1],
  })
}
export function base64ToFile(dataUrl, filename = 'file') {
  const blob = base64ToBlob(dataUrl)
  return new File([blob], filename, { type: blob.type })
}
