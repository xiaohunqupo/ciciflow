/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { NodeExecutor } from './createRuntime'

function asNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value)
  if (Number.isNaN(parsed)) {
    throw new Error('需要数字')
  }
  return parsed
}

function asString(value: unknown): string {
  return value == null ? '' : String(value)
}

export const demoExecutors: Record<string, NodeExecutor> = {
  string_input: ({ value }) => ({ value: asString(value) }),
  number_input: ({ value }) => ({ value: asNumber(value ?? 0) }),
  image_input: ({ image }) => ({ image }),
  concat: ({ a, b, separator }) => ({
    value: `${asString(a)}${asString(separator)}${asString(b)}`,
  }),
  add: ({ a, b }) => ({ value: asNumber(a ?? 0) + asNumber(b ?? 0) }),
  image_preview: ({ image }) => ({ image }),
  any_relay: ({ value }) => ({ value }),
  preview: ({ value }) => ({ value }),
  number_list: ({ values }) => {
    const parsed = typeof values === 'string' ? JSON.parse(values) : values
    if (!Array.isArray(parsed)) {
      throw new Error('Values 必须是 JSON 数组')
    }
    return { collection: parsed.map((item) => asNumber(item)) }
  },
  iterate: ({ collection }) => {
    if (!Array.isArray(collection)) {
      throw new Error('Iterate 需要集合输入')
    }
    return { collection }
  },
  collect: ({ item }) => ({ item }),
}
