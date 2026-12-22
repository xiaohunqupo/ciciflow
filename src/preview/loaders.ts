/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

export type PreviewLibrary = 'pdfjs-dist' | 'mammoth' | 'exceljs'

const loaded = new Set<PreviewLibrary>()
const pending = new Map<PreviewLibrary, Promise<unknown>>()

export function getLoadedPreviewLibraries(): PreviewLibrary[] {
  return [...loaded]
}

export function resetPreviewLibraries(): void {
  loaded.clear()
  pending.clear()
}

async function loadLibrary<T>(name: PreviewLibrary, importer: () => Promise<T>): Promise<T> {
  const existing = pending.get(name)
  if (existing) {
    return existing as Promise<T>
  }
  const task = importer()
    .then((mod) => {
      loaded.add(name)
      return mod
    })
    .catch((error) => {
      pending.delete(name)
      throw error
    })
  pending.set(name, task)
  return task
}

export function loadPdfJs() {
  return loadLibrary('pdfjs-dist', () => import('pdfjs-dist'))
}

export function loadMammoth() {
  return loadLibrary('mammoth', () => import('mammoth'))
}

export function loadExcelJs() {
  return loadLibrary('exceljs', () => import('exceljs'))
}
