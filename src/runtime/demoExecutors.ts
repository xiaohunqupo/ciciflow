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

function asInteger(value: unknown): number {
  const parsed = asNumber(value)
  if (!Number.isInteger(parsed)) {
    throw new Error('需要整数')
  }
  return parsed
}

function asString(value: unknown): string {
  return value == null ? '' : String(value)
}

function asBoolean(value: unknown): boolean {
  return Boolean(value)
}

function asList(value: unknown): unknown[] {
  const parsed = typeof value === 'string' ? JSON.parse(value) : value
  if (!Array.isArray(parsed)) {
    throw new Error('需要集合')
  }
  return parsed
}

function parseJsonList(value: unknown): unknown[] {
  const parsed = typeof value === 'string' ? JSON.parse(value || '[]') : value
  if (!Array.isArray(parsed)) {
    throw new Error('Values 必须是 JSON 数组')
  }
  return parsed
}

function seededUnit(seed: number, index = 0): number {
  let state = (seed + index * 0x9e3779b9) >>> 0
  state += 0x6d2b79f5
  let next = Math.imul(state ^ (state >>> 15), 1 | state)
  next ^= next + Math.imul(next ^ (next >>> 7), 61 | next)
  return ((next ^ (next >>> 14)) >>> 0) / 4294967296
}

function randomInt(seed: number, min: number, max: number, index = 0): number {
  if (max < min) {
    throw new Error('Max 不能小于 Min')
  }
  const span = max - min + 1
  return min + Math.floor(seededUnit(seed, index) * span)
}

function applyMath(operation: string, a: number, b: number, integer: boolean): number {
  let result: number
  switch (operation) {
    case 'SUB':
      result = a - b
      break
    case 'MUL':
      result = a * b
      break
    case 'DIV':
      if (b === 0) {
        throw new Error('不能除以 0')
      }
      result = integer ? Math.trunc(a / b) : a / b
      break
    case 'MOD':
      if (b === 0) {
        throw new Error('不能除以 0')
      }
      result = a % b
      break
    case 'POW':
      result = a ** b
      break
    case 'MIN':
      result = Math.min(a, b)
      break
    case 'MAX':
      result = Math.max(a, b)
      break
    case 'SQRT':
      if (a < 0) {
        throw new Error('不能对负数开方')
      }
      result = Math.sqrt(a)
      break
    case 'ABS':
      result = Math.abs(a)
      break
    default:
      result = a + b
  }
  if (integer && !Number.isInteger(result)) {
    throw new Error('整数运算结果必须是整数')
  }
  return result
}

function compareValues(operation: string, a: unknown, b: unknown): boolean {
  const left = typeof a === 'number' || typeof b === 'number' ? asNumber(a) : a
  const right = typeof a === 'number' || typeof b === 'number' ? asNumber(b) : b
  switch (operation) {
    case 'NEQ':
      return left !== right
    case 'GT':
      return (left as number) > (right as number)
    case 'GTE':
      return (left as number) >= (right as number)
    case 'LT':
      return (left as number) < (right as number)
    case 'LTE':
      return (left as number) <= (right as number)
    default:
      return left === right
  }
}

function imageUrl(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }
  if (value && typeof value === 'object' && 'url' in value) {
    return String((value as { url: string }).url)
  }
  return ''
}

function asFile(value: unknown) {
  if (typeof value === 'string') {
    return { url: value }
  }
  if (value && typeof value === 'object' && 'url' in value) {
    return value
  }
  return { url: '' }
}

function readImageSize(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    if (!url) {
      reject(new Error('需要图片'))
      return
    }
    const image = new Image()
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => reject(new Error('无法读取图片尺寸'))
    image.src = url
  })
}

function buildRange(start: number, stop: number, step: number): number[] {
  if (step === 0) {
    throw new Error('Step 不能为 0')
  }
  const values: number[] = []
  if (step > 0) {
    for (let value = start; value < stop; value += step) {
      values.push(value)
      if (values.length > 10000) {
        throw new Error('序列过长')
      }
    }
  } else {
    for (let value = start; value > stop; value += step) {
      values.push(value)
      if (values.length > 10000) {
        throw new Error('序列过长')
      }
    }
  }
  return values
}

export const demoExecutors: Record<string, NodeExecutor> = {
  string_input: ({ value }) => ({ value: asString(value) }),
  integer_input: ({ value }) => ({ value: asInteger(value ?? 0) }),
  number_input: ({ value }) => ({ value: asNumber(value ?? 0) }),
  boolean_input: ({ value }) => ({ value: asBoolean(value) }),
  color_input: ({ value }) => ({ value: asString(value || '#000000') }),
  image_input: ({ image }) => ({ image }),
  file_input: ({ file }) => ({ file: asFile(file) }),
  string_collection: ({ values }) => ({ collection: parseJsonList(values).map((item) => asString(item)) }),
  integer_collection: ({ values }) => ({ collection: parseJsonList(values).map((item) => asInteger(item)) }),
  number_list: ({ values }) => ({ collection: parseJsonList(values).map((item) => asNumber(item)) }),
  boolean_collection: ({ values }) => ({ collection: parseJsonList(values).map((item) => asBoolean(item)) }),
  concat: ({ a, b, separator }) => ({
    value: `${asString(a)}${asString(separator)}${asString(b)}`,
  }),
  string_replace: ({ value, search, replace }) => ({
    value: asString(search) ? asString(value).split(asString(search)).join(asString(replace)) : asString(value),
  }),
  string_split: ({ value, separator }) => {
    const source = asString(value)
    const token = asString(separator)
    return { collection: token ? source.split(token) : [...source] }
  },
  string_length: ({ value }) => ({ value: asString(value).length }),
  string_case: ({ value, mode }) => {
    const source = asString(value)
    if (mode === 'lower') {
      return { value: source.toLowerCase() }
    }
    if (mode === 'trim') {
      return { value: source.trim() }
    }
    return { value: source.toUpperCase() }
  },
  to_string: ({ value }) => ({
    value: typeof value === 'string' ? value : JSON.stringify(value ?? ''),
  }),
  add: ({ a, b }) => ({ value: asNumber(a ?? 0) + asNumber(b ?? 0) }),
  subtract: ({ a, b }) => ({ value: asNumber(a ?? 0) - asNumber(b ?? 0) }),
  multiply: ({ a, b }) => ({ value: asNumber(a ?? 0) * asNumber(b ?? 0) }),
  divide: ({ a, b }) => {
    const divisor = asNumber(b ?? 0)
    if (divisor === 0) {
      throw new Error('不能除以 0')
    }
    return { value: asNumber(a ?? 0) / divisor }
  },
  integer_math: ({ operation, a, b }) => ({
    value: applyMath(asString(operation || 'ADD'), asInteger(a ?? 0), asInteger(b ?? 0), true),
  }),
  float_math: ({ operation, a, b }) => ({
    value: applyMath(asString(operation || 'ADD'), asNumber(a ?? 0), asNumber(b ?? 0), false),
  }),
  round_number: ({ value, digits }) => {
    const places = asInteger(digits ?? 0)
    const factor = 10 ** places
    return { value: Math.round(asNumber(value ?? 0) * factor) / factor }
  },
  clamp: ({ value, min, max }) => {
    const lower = asNumber(min ?? 0)
    const upper = asNumber(max ?? 0)
    if (upper < lower) {
      throw new Error('Max 不能小于 Min')
    }
    return { value: Math.min(upper, Math.max(lower, asNumber(value ?? 0))) }
  },
  random_integer: ({ seed, min, max }) => ({
    value: randomInt(asInteger(seed ?? 0), asInteger(min ?? 0), asInteger(max ?? 0)),
  }),
  random_float: ({ seed, min, max }) => {
    const lower = asNumber(min ?? 0)
    const upper = asNumber(max ?? 1)
    if (upper < lower) {
      throw new Error('Max 不能小于 Min')
    }
    return { value: lower + seededUnit(asInteger(seed ?? 0)) * (upper - lower) }
  },
  boolean_not: ({ value }) => ({ value: !asBoolean(value) }),
  boolean_and: ({ a, b }) => ({ value: asBoolean(a) && asBoolean(b) }),
  boolean_or: ({ a, b }) => ({ value: asBoolean(a) || asBoolean(b) }),
  compare: ({ operation, a, b }) => ({ value: compareValues(asString(operation || 'EQ'), a, b) }),
  if_value: ({ condition, if_true, if_false }) => ({ value: asBoolean(condition) ? if_true : if_false }),
  to_integer: ({ value }) => ({ value: Math.trunc(asNumber(value)) }),
  to_float: ({ value }) => ({ value: asNumber(value) }),
  integer_range: ({ start, stop, step }) => ({
    collection: buildRange(asInteger(start ?? 0), asInteger(stop ?? 0), asInteger(step ?? 1)),
  }),
  integer_range_size: ({ start, size, step }) => {
    const count = asInteger(size ?? 0)
    if (count < 0 || count > 10000) {
      throw new Error('Size 超出范围')
    }
    const origin = asInteger(start ?? 0)
    const delta = asInteger(step ?? 1)
    return { collection: Array.from({ length: count }, (_, index) => origin + index * delta) }
  },
  random_range: ({ seed, size, min, max }) => {
    const count = asInteger(size ?? 0)
    if (count < 0 || count > 10000) {
      throw new Error('Size 超出范围')
    }
    const lower = asInteger(min ?? 0)
    const upper = asInteger(max ?? 0)
    const base = asInteger(seed ?? 0)
    return { collection: Array.from({ length: count }, (_, index) => randomInt(base, lower, upper, index)) }
  },
  concatenate_collections: ({ first, second }) => ({
    collection: [...(first == null ? [] : asList(first)), ...(second == null ? [] : asList(second))],
  }),
  collection_count: ({ collection }) => ({ value: asList(collection).length }),
  collection_item: ({ collection, index }) => {
    const list = asList(collection)
    const position = asInteger(index ?? 0)
    if (position < 0 || position >= list.length) {
      throw new Error('Index 超出集合范围')
    }
    return { item: list[position] }
  },
  image_preview: ({ image }) => ({ image }),
  image_size: async ({ image }) => readImageSize(imageUrl(image)),
  any_relay: ({ value }) => ({ value }),
  preview: ({ value }) => ({ value }),
  iterate: ({ collection }) => {
    if (!Array.isArray(collection)) {
      throw new Error('Iterate 需要集合输入')
    }
    return { collection }
  },
  collect: ({ item }) => ({ item }),
}
