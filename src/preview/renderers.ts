/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import { markRaw } from 'vue'
import AudioPreview from '../components/preview/AudioPreview.vue'
import CsvPreview from '../components/preview/CsvPreview.vue'
import DocxPreview from '../components/preview/DocxPreview.vue'
import FileFallbackPreview from '../components/preview/FileFallbackPreview.vue'
import ImagePreview from '../components/preview/ImagePreview.vue'
import PdfPreview from '../components/preview/PdfPreview.vue'
import TextPreview from '../components/preview/TextPreview.vue'
import VideoPreview from '../components/preview/VideoPreview.vue'
import XlsxPreview from '../components/preview/XlsxPreview.vue'
import type { PreviewRenderer } from '../types/preview'
import { detectPreviewKind } from './fileValue'
import { loadExcelJs, loadMammoth, loadPdfJs } from './loaders'

export const builtinPreviewRenderers: PreviewRenderer[] = [
  { id: 'image', match: (value) => detectPreviewKind(value) === 'image', component: markRaw(ImagePreview) },
  { id: 'audio', match: (value) => detectPreviewKind(value) === 'audio', component: markRaw(AudioPreview) },
  { id: 'video', match: (value) => detectPreviewKind(value) === 'video', component: markRaw(VideoPreview) },
  {
    id: 'pdf',
    match: (value) => detectPreviewKind(value) === 'pdf',
    load: async () => {
      await loadPdfJs()
    },
    component: markRaw(PdfPreview),
  },
  {
    id: 'docx',
    match: (value) => detectPreviewKind(value) === 'docx',
    load: async () => {
      await loadMammoth()
    },
    component: markRaw(DocxPreview),
  },
  {
    id: 'xlsx',
    match: (value) => detectPreviewKind(value) === 'xlsx',
    load: async () => {
      await loadExcelJs()
    },
    component: markRaw(XlsxPreview),
  },
  { id: 'csv', match: (value) => detectPreviewKind(value) === 'csv', component: markRaw(CsvPreview) },
  {
    id: 'json',
    match: (value) => detectPreviewKind(value) === 'json',
    component: markRaw(TextPreview),
  },
  {
    id: 'text',
    match: (value) => detectPreviewKind(value) === 'text',
    component: markRaw(TextPreview),
  },
  { id: 'file', match: (value) => detectPreviewKind(value) === 'file', component: markRaw(FileFallbackPreview) },
]

export function mergePreviewRenderers(extra?: PreviewRenderer[]): PreviewRenderer[] {
  if (!extra?.length) {
    return builtinPreviewRenderers
  }
  const extras = extra.map((item) => ({ ...item, component: markRaw(item.component) }))
  const extraIds = new Set(extras.map((item) => item.id))
  return [...extras, ...builtinPreviewRenderers.filter((item) => !extraIds.has(item.id))]
}

export function matchPreviewRenderer(value: unknown, renderers: PreviewRenderer[]): PreviewRenderer | undefined {
  return renderers.find((renderer) => renderer.match(value))
}
