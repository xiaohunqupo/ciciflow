/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { NodeTemplate } from '../types/node'
import { mimeFromName } from '../preview/fileValue'

export const CLIPBOARD_PREFIX = 'ciciflow-clipboard:'

export type PasteTextKind = 'integer' | 'float' | 'string'

export interface PasteTextValue {
  kind: PasteTextKind
  value: string | number
}

export function createClipboardToken(id: string): string {
  return `${CLIPBOARD_PREFIX}${id}`
}

export function isInternalClipboardText(text: string, token: string | null): boolean {
  return Boolean(token && text === token)
}

export function classifyPasteText(text: string): PasteTextValue | null {
  const trimmed = text.trim()
  if (!trimmed) {
    return null
  }
  if (/^[+-]?\d+$/.test(trimmed)) {
    const value = Number(trimmed)
    if (Number.isSafeInteger(value)) {
      return { kind: 'integer', value }
    }
  }
  if (/^[+-]?(?:\d+\.\d*|\.\d+|\d+)(?:e[+-]?\d+)?$/i.test(trimmed)) {
    const value = Number(trimmed)
    if (Number.isFinite(value)) {
      return { kind: 'float', value }
    }
  }
  return { kind: 'string', value: text }
}

export function isImageFile(file: { type?: string; name?: string }): boolean {
  if (file.type?.startsWith('image/')) {
    return true
  }
  const mime = file.name ? mimeFromName(file.name) : undefined
  return Boolean(mime?.startsWith('image/'))
}

export function findPasteTemplate(
  templates: NodeTemplate[],
  kind: 'image' | 'file' | PasteTextKind,
): { template: NodeTemplate; fieldName: string } | null {
  const preferred =
    kind === 'image'
      ? 'image_input'
      : kind === 'file'
        ? 'file_input'
        : kind === 'integer'
          ? 'integer_input'
          : kind === 'float'
            ? 'number_input'
            : 'string_input'
  const fieldType =
    kind === 'image' ? 'Image' : kind === 'file' ? 'File' : kind === 'integer' ? 'Integer' : kind === 'float' ? 'Float' : 'String'
  const preferredTemplate = templates.find((template) => template.type === preferred)
  const template =
    preferredTemplate ??
    templates.find((item) => Object.values(item.inputs).some((field) => field.type.name === fieldType && field.stateful))
  if (!template) {
    return null
  }
  const field =
    Object.values(template.inputs).find((item) => item.type.name === fieldType) ??
    Object.values(template.inputs).find((item) => item.stateful)
  if (!field) {
    return null
  }
  return { template, fieldName: field.name }
}
