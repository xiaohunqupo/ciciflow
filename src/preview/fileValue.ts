/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FileValue } from '../types/file'

export type PreviewKind =
  | 'image'
  | 'audio'
  | 'video'
  | 'pdf'
  | 'docx'
  | 'xlsx'
  | 'csv'
  | 'json'
  | 'text'
  | 'file'
  | 'unknown'

const EXT_KIND: Record<string, PreviewKind> = {
  '.png': 'image',
  '.jpg': 'image',
  '.jpeg': 'image',
  '.gif': 'image',
  '.webp': 'image',
  '.svg': 'image',
  '.bmp': 'image',
  '.ico': 'image',
  '.mp3': 'audio',
  '.wav': 'audio',
  '.ogg': 'audio',
  '.m4a': 'audio',
  '.aac': 'audio',
  '.flac': 'audio',
  '.mp4': 'video',
  '.webm': 'video',
  '.ogv': 'video',
  '.mov': 'video',
  '.m4v': 'video',
  '.pdf': 'pdf',
  '.docx': 'docx',
  '.xlsx': 'xlsx',
  '.csv': 'csv',
  '.json': 'json',
  '.txt': 'text',
  '.md': 'text',
  '.log': 'text',
}

const MIME_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
  'audio/mpeg': '.mp3',
  'audio/wav': '.wav',
  'video/mp4': '.mp4',
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'text/csv': '.csv',
  'application/json': '.json',
  'text/plain': '.txt',
}

export function isFileValue(value: unknown): value is FileValue {
  return Boolean(value && typeof value === 'object' && typeof (value as FileValue).url === 'string')
}

export function asFileValue(value: unknown): FileValue | null {
  if (isFileValue(value)) {
    return value
  }
  if (typeof value === 'string' && /^(data:|https?:|blob:)/.test(value)) {
    return { url: value }
  }
  if (value && typeof value === 'object' && 'url' in value && typeof (value as { url: unknown }).url === 'string') {
    return {
      url: (value as { url: string }).url,
      name: 'name' in value ? String((value as { name?: unknown }).name ?? '') || undefined : undefined,
      mime: 'mime' in value ? String((value as { mime?: unknown }).mime ?? '') || undefined : undefined,
      size: 'size' in value && typeof (value as { size?: unknown }).size === 'number' ? (value as { size: number }).size : undefined,
    }
  }
  return null
}

export function fileUrl(value: unknown): string {
  const file = asFileValue(value)
  if (file?.url) {
    return file.url
  }
  return typeof value === 'string' ? value : ''
}

export function mimeFromName(name: string): string | undefined {
  const ext = extensionOf(name)
  const entry = Object.entries(MIME_EXT).find(([, value]) => value === ext || (ext === '.jpeg' && value === '.jpg'))
  return entry?.[0]
}

function extensionOf(value: string): string {
  const clean = value.split('?')[0]?.split('#')[0] ?? ''
  const base = clean.split('/').pop() ?? clean
  const dot = base.lastIndexOf('.')
  return dot >= 0 ? base.slice(dot).toLowerCase() : ''
}

export function mimeFromUrl(url: string): string | undefined {
  const match = /^data:([^;,]+)/i.exec(url)
  if (match?.[1]) {
    return match[1].toLowerCase()
  }
  return mimeFromName(url)
}

function kindFromMime(mime: string): PreviewKind | null {
  const value = mime.toLowerCase()
  if (!value) {
    return null
  }
  if (value.startsWith('image/')) {
    return 'image'
  }
  if (value.startsWith('audio/')) {
    return 'audio'
  }
  if (value.startsWith('video/')) {
    return 'video'
  }
  if (value === 'application/pdf') {
    return 'pdf'
  }
  if (value === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return 'docx'
  }
  if (value === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
    return 'xlsx'
  }
  if (value === 'text/csv' || value === 'application/csv') {
    return 'csv'
  }
  if (value === 'application/json' || value.endsWith('+json')) {
    return 'json'
  }
  if (value.startsWith('text/')) {
    return 'text'
  }
  return null
}

function kindFromName(value: string): PreviewKind | null {
  return EXT_KIND[extensionOf(value)] ?? null
}

function kindsAgree(left: PreviewKind | null, right: PreviewKind | null): boolean {
  if (!left || !right || left === 'unknown' || right === 'unknown' || left === 'file' || right === 'file') {
    return true
  }
  return left === right
}

export function resolveFileValue(value: unknown): FileValue | null {
  const file = asFileValue(value)
  if (!file) {
    return null
  }
  const dataMime = file.url.startsWith('data:') ? mimeFromUrl(file.url) : undefined
  const mime = dataMime || file.mime || mimeFromUrl(file.url) || (file.name ? mimeFromName(file.name) : undefined)
  const kind = detectPreviewKind({ ...file, mime })
  const nameKind = file.name ? kindFromName(file.name) : null
  const mimeKind = file.mime ? kindFromMime(file.mime) : null
  const nameOk = kindsAgree(nameKind, kind)
  const mimeOk = !dataMime || !file.mime || file.mime === dataMime || kindsAgree(mimeKind, kindFromMime(dataMime))
  return {
    url: file.url,
    name: nameOk ? file.name : undefined,
    mime,
    size: nameOk && mimeOk ? file.size : undefined,
  }
}

export function detectPreviewKind(value: unknown): PreviewKind {
  if (value == null) {
    return 'unknown'
  }
  if (Array.isArray(value)) {
    return 'json'
  }
  const file = asFileValue(value)
  if (file) {
    const dataMime = file.url.startsWith('data:') ? mimeFromUrl(file.url) : undefined
    return (
      kindFromMime(dataMime ?? '') ||
      kindFromMime(file.mime ?? '') ||
      kindFromMime(mimeFromUrl(file.url) ?? '') ||
      kindFromName(file.name ?? '') ||
      kindFromName(file.url) ||
      'file'
    )
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      return 'json'
    }
    return 'text'
  }
  if (typeof value === 'object') {
    return 'json'
  }
  return 'text'
}

export async function readFileBuffer(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`无法读取文件：${response.status}`)
  }
  return response.arrayBuffer()
}

function decodeBase64(data: string): string {
  const binary = atob(data)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export async function readFileText(url: string): Promise<string> {
  if (url.startsWith('data:')) {
    const comma = url.indexOf(',')
    const meta = url.slice(0, comma)
    const data = url.slice(comma + 1)
    if (meta.includes(';base64')) {
      return decodeBase64(data)
    }
    return decodeURIComponent(data)
  }
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`无法读取文件：${response.status}`)
  }
  return response.text()
}
