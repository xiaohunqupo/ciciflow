/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import { parseCsv } from './csv'
import { detectPreviewKind, readFileBuffer, readFileText, resolveFileValue } from './fileValue'
import { loadExcelJs, loadMammoth, loadPdfJs } from './loaders'
import { pdfWorkerSrc } from './pdfWorker'

const THUMB_WIDTH = 280
const THUMB_HEIGHT = 140
const cache = new Map<string, Promise<string | null>>()

function cacheKey(value: unknown): string {
  const file = resolveFileValue(value)
  if (file?.url) {
    return `${detectPreviewKind(value)}:${file.url}`
  }
  return `${detectPreviewKind(value)}:${typeof value === 'string' ? value : JSON.stringify(value ?? null)}`
}

function createCanvas(): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas')
  canvas.width = THUMB_WIDTH
  canvas.height = THUMB_HEIGHT
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('无法创建画布')
  }
  return { canvas, context }
}

function drawFitted(
  context: CanvasRenderingContext2D,
  source: CanvasImageSource,
  width: number,
  height: number,
  background: string,
) {
  context.fillStyle = background
  context.fillRect(0, 0, THUMB_WIDTH, THUMB_HEIGHT)
  const scale = Math.min(THUMB_WIDTH / width, THUMB_HEIGHT / height)
  const drawWidth = width * scale
  const drawHeight = height * scale
  context.drawImage(source, (THUMB_WIDTH - drawWidth) / 2, (THUMB_HEIGHT - drawHeight) / 2, drawWidth, drawHeight)
}

function canvasUrl(canvas: HTMLCanvasElement, type: 'image/jpeg' | 'image/png'): string {
  return canvas.toDataURL(type, type === 'image/jpeg' ? 0.82 : undefined)
}

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = []
  for (const paragraph of text.replace(/\r/g, '').split('\n')) {
    let current = ''
    for (const char of paragraph || ' ') {
      const next = current + char
      if (context.measureText(next).width > maxWidth && current) {
        lines.push(current)
        current = char
      } else {
        current = next
      }
      if (lines.length >= maxLines) {
        return lines
      }
    }
    lines.push(current)
    if (lines.length >= maxLines) {
      return lines
    }
  }
  return lines
}

function textThumbnail(text: string): string {
  const { canvas, context } = createCanvas()
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, THUMB_WIDTH, THUMB_HEIGHT)
  context.fillStyle = '#1f2329'
  context.font = '12px sans-serif'
  context.textBaseline = 'top'
  const lines = wrapLines(context, text.trim() || ' ', THUMB_WIDTH - 16, 8)
  lines.forEach((line, index) => {
    context.fillText(line, 8, 8 + index * 16, THUMB_WIDTH - 16)
  })
  return canvasUrl(canvas, 'image/png')
}

function placeholderThumbnail(value: unknown): string {
  const kind = detectPreviewKind(value)
  const file = resolveFileValue(value)
  const title = file?.name || file?.url.split('/').pop() || kind
  const labels: Record<string, string> = {
    audio: '音频',
    video: '视频',
    file: '文件',
    unknown: '预览',
  }
  const { canvas, context } = createCanvas()
  context.fillStyle = '#1a1d24'
  context.fillRect(0, 0, THUMB_WIDTH, THUMB_HEIGHT)
  context.fillStyle = '#e8eaed'
  context.font = '14px sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText((labels[kind] ?? '预览').slice(0, 18), THUMB_WIDTH / 2, THUMB_HEIGHT / 2 - 12, THUMB_WIDTH - 24)
  context.fillStyle = '#9aa0a6'
  context.font = '12px sans-serif'
  context.fillText(String(title).slice(0, 28), THUMB_WIDTH / 2, THUMB_HEIGHT / 2 + 12, THUMB_WIDTH - 24)
  return canvasUrl(canvas, 'image/png')
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('无法读取图片'))
    image.src = url
  })
}

function loadVideoFrame(url: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    const fail = () => reject(new Error('无法读取视频'))
    video.onerror = fail
    video.onloadeddata = () => {
      if (video.currentTime < 0.1 && video.duration > 0.1) {
        video.currentTime = 0.1
        return
      }
      resolve(video)
    }
    video.onseeked = () => resolve(video)
    video.src = url
  })
}

function cellText(cell: unknown): string {
  if (cell == null) {
    return ''
  }
  if (typeof cell === 'object') {
    if ('text' in cell && (cell as { text?: unknown }).text != null) {
      return String((cell as { text: unknown }).text)
    }
    if ('result' in cell && (cell as { result?: unknown }).result != null) {
      return String((cell as { result: unknown }).result)
    }
    if ('richText' in cell && Array.isArray((cell as { richText?: unknown }).richText)) {
      return (cell as { richText: Array<{ text?: string }> }).richText.map((part) => part.text ?? '').join('')
    }
  }
  return String(cell)
}

async function buildThumbnail(value: unknown): Promise<string | null> {
  const kind = detectPreviewKind(value)
  const file = resolveFileValue(value)
  if (kind === 'image' && file?.url) {
    const image = await loadImage(file.url)
    const { canvas, context } = createCanvas()
    drawFitted(context, image, image.naturalWidth || THUMB_WIDTH, image.naturalHeight || THUMB_HEIGHT, '#111111')
    return canvasUrl(canvas, 'image/jpeg')
  }
  if (kind === 'video' && file?.url) {
    const video = await loadVideoFrame(file.url)
    const { canvas, context } = createCanvas()
    drawFitted(context, video, video.videoWidth || THUMB_WIDTH, video.videoHeight || THUMB_HEIGHT, '#111111')
    return canvasUrl(canvas, 'image/jpeg')
  }
  if (kind === 'pdf' && file?.url) {
    const pdfjs = await loadPdfJs()
    pdfjs.GlobalWorkerOptions.workerSrc = await pdfWorkerSrc()
    const doc = await pdfjs.getDocument({ data: await readFileBuffer(file.url) }).promise
    const page = await doc.getPage(1)
    const viewport = page.getViewport({ scale: 1 })
    const scale = Math.min(THUMB_WIDTH / viewport.width, THUMB_HEIGHT / viewport.height)
    const fitted = page.getViewport({ scale })
    const pageCanvas = document.createElement('canvas')
    pageCanvas.width = fitted.width
    pageCanvas.height = fitted.height
    const pageContext = pageCanvas.getContext('2d')
    if (!pageContext) {
      throw new Error('无法创建画布')
    }
    await page.render({ canvasContext: pageContext, viewport: fitted, canvas: null }).promise
    const { canvas, context } = createCanvas()
    drawFitted(context, pageCanvas, pageCanvas.width, pageCanvas.height, '#111111')
    return canvasUrl(canvas, 'image/jpeg')
  }
  if (kind === 'docx' && file?.url) {
    const mammoth = await loadMammoth()
    const result = await mammoth.convertToHtml({ arrayBuffer: await readFileBuffer(file.url) })
    const text = result.value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    return textThumbnail(text)
  }
  if (kind === 'xlsx' && file?.url) {
    const ExcelJS = await loadExcelJs()
    const workbook = new ExcelJS.Workbook()
    await workbook.xlsx.load(await readFileBuffer(file.url))
    const sheet = workbook.worksheets[0]
    const lines: string[] = []
    sheet?.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber > 8) {
        return
      }
      const values = Array.isArray(row.values) ? row.values.slice(1) : []
      lines.push(values.map((cell) => cellText(cell)).join('  '))
    })
    return textThumbnail(lines.join('\n'))
  }
  if ((kind === 'csv' || kind === 'json' || kind === 'text') && file?.url) {
    const text = await readFileText(file.url)
    if (kind === 'csv') {
      return textThumbnail(
        parseCsv(text, 8)
          .map((row) => row.join('  '))
          .join('\n'),
      )
    }
    return textThumbnail(text)
  }
  if (kind === 'json' || kind === 'text') {
    const text = typeof value === 'string' ? value : JSON.stringify(value ?? null, null, 2)
    return textThumbnail(text)
  }
  return placeholderThumbnail(value)
}

export function getPreviewThumbnail(value: unknown): Promise<string | null> {
  if (value == null || value === '') {
    return Promise.resolve(null)
  }
  const key = cacheKey(value)
  const existing = cache.get(key)
  if (existing) {
    return existing
  }
  const task = buildThumbnail(value).catch(() => {
    try {
      return placeholderThumbnail(value)
    } catch {
      cache.delete(key)
      return null
    }
  })
  cache.set(key, task)
  return task
}

export function clearPreviewThumbnails(): void {
  cache.clear()
}
