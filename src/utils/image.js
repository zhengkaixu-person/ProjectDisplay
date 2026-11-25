import { fileToBase64, base64ToBlob, base64ToFile } from './file'
const IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/bmp',
]
export function imageToBase64(file) {
  if (!(file instanceof Blob) || !IMAGE_TYPES.includes(file.type))
    return Promise.reject(new TypeError('请选择支持的图片文件'))
  return fileToBase64(file)
}
export function base64ToImageFile(dataUrl, filename = 'image.png') {
  const file = base64ToFile(dataUrl, filename)
  if (!IMAGE_TYPES.includes(file.type)) throw new TypeError('Data URL 不是支持的图片类型')
  return file
}
/** 返回已加载的 HTMLImageElement，需要上传时使用 base64ToImageFile。 */
export async function base64ToImage(dataUrl) {
  const blob = base64ToBlob(dataUrl)
  if (!IMAGE_TYPES.includes(blob.type)) throw new TypeError('Data URL 不是支持的图片类型')
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}
export async function compressImage(
  file,
  { maxWidth = 1920, maxHeight = 1920, quality = 0.8, type = 'image/jpeg' } = {},
) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type))
    throw new TypeError('压缩输出仅支持 JPEG、PNG、WebP')
  if (!(maxWidth > 0 && maxHeight > 0 && quality > 0 && quality <= 1))
    throw new RangeError('请设置有效的图片尺寸和压缩质量')
  const image = await base64ToImage(await imageToBase64(file))
  const scale = Math.min(1, maxWidth / image.naturalWidth, maxHeight / image.naturalHeight)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('浏览器不支持 Canvas')
  if (type === 'image/jpeg') {
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('图片压缩失败'))),
      type,
      quality,
    ),
  )
}
