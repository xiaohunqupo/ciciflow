/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

const PREVIEW_KEYS = ['preview', 'file', 'image', 'value', 'collection', 'table'] as const

function pickFromRecord(record?: Record<string, unknown>): unknown {
  if (!record) {
    return undefined
  }
  for (const key of PREVIEW_KEYS) {
    if (record[key] !== undefined) {
      return record[key]
    }
  }
  const values = Object.values(record).filter((item) => item !== undefined)
  if (values.length === 1) {
    return values[0]
  }
  if (values.length > 1) {
    return record
  }
  return undefined
}

export function pickPreviewValue(
  outputs?: Record<string, unknown>,
  inputs?: Record<string, unknown>,
): unknown {
  return pickFromRecord(outputs) ?? pickFromRecord(inputs)
}

export function isPreviewNode(node: { type: string; kind?: string; preview?: boolean }): boolean {
  return Boolean(node.preview || node.kind === 'preview' || node.type === 'preview')
}
