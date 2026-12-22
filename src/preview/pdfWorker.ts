/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

declare const __CICIFLOW_LIB__: boolean

export async function pdfWorkerSrc(): Promise<string> {
  if (__CICIFLOW_LIB__) {
    return new URL('./pdf.worker.min.mjs', import.meta.url).href
  }
  const worker = await import('./pdfWorkerUrl')
  return worker.default
}
