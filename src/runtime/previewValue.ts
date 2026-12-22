/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

const PREVIEW_KEYS = ['preview', 'file', 'image', 'value', 'collection', 'table'] as const

export function pickPreviewValue(
  outputs?: Record<string, unknown>,
  inputs?: Record<string, unknown>,
): unknown {
  if (outputs) {
    for (const key of PREVIEW_KEYS) {
      if (outputs[key] !== undefined) {
        return outputs[key]
      }
    }
  }
  if (inputs) {
    for (const key of PREVIEW_KEYS) {
      if (inputs[key] !== undefined) {
        return inputs[key]
      }
    }
  }
  return undefined
}

export function isPreviewNode(node: { type: string; kind?: string; preview?: boolean }): boolean {
  return Boolean(node.preview || node.kind === 'preview' || node.type === 'preview' || node.type === 'image_preview')
}
