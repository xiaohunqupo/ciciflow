/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FileValue } from '../types/file'

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|ico)(\?|$)/i
const AUDIO_EXT = /\.(mp3|wav|ogg|m4a|aac|flac)(\?|$)/i
const VIDEO_EXT = /\.(mp4|webm|ogv|mov|m4v)(\?|$)/i
const PDF_EXT = /\.pdf(\?|$)/i
const DOCX_EXT = /\.docx(\?|$)/i
const XLSX_EXT = /\.(xlsx|xls)(\?|$)/i
const CSV_EXT = /\.csv(\?|$)/i
const TEXT_EXT = /\.(txt|md|json|log)(\?|$)/i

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
    }
  }
  return null
}

function sourceText(file: FileValue): string {
  return `${file.mime ?? ''} ${file.name ?? ''} ${file.url}`.toLowerCase()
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
    const text = sourceText(file)
    if (file.mime?.startsWith('image/') || text.startsWith('data:image') || IMAGE_EXT.test(text)) {
      return 'image'
    }
    if (file.mime?.startsWith('audio/') || text.startsWith('data:audio') || AUDIO_EXT.test(text)) {
      return 'audio'
    }
    if (file.mime?.startsWith('video/') || text.startsWith('data:video') || VIDEO_EXT.test(text)) {
      return 'video'
    }
    if (file.mime === 'application/pdf' || text.startsWith('data:application/pdf') || PDF_EXT.test(text)) {
      return 'pdf'
    }
    if (
      file.mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      DOCX_EXT.test(text)
    ) {
      return 'docx'
    }
    if (
      file.mime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.mime === 'application/vnd.ms-excel' ||
      XLSX_EXT.test(text)
    ) {
      return 'xlsx'
    }
    if (file.mime === 'text/csv' || CSV_EXT.test(text)) {
      return 'csv'
    }
    if (file.mime?.startsWith('text/') || TEXT_EXT.test(text) || text.startsWith('data:text')) {
      return file.mime === 'application/json' || /\.json(\?|$)/i.test(text) ? 'json' : 'text'
    }
    return 'file'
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

export async function readFileText(url: string): Promise<string> {
  if (url.startsWith('data:')) {
    const comma = url.indexOf(',')
    const meta = url.slice(0, comma)
    const data = url.slice(comma + 1)
    if (meta.includes(';base64')) {
      return atob(data)
    }
    return decodeURIComponent(data)
  }
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`无法读取文件：${response.status}`)
  }
  return response.text()
}
