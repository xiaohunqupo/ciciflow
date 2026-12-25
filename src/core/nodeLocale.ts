/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FieldTemplate } from '../types/field'
import type { CiciNode, NodeTemplate } from '../types/node'
import { builtinNodeLocale, type NodeLocaleText } from '../templates/builtinLocale'

export type CiciLocale = 'zh' | 'en'

const localizedTemplates = new WeakMap<NodeTemplate, Partial<Record<CiciLocale, NodeTemplate>>>()

function localizeField(field: FieldTemplate, titles: Record<string, string> | undefined, choiceLabels?: Record<string, string>): FieldTemplate {
  const title = titles?.[field.name] ?? field.title
  const labels = choiceLabels ?? field.constraints?.choiceLabels
  if (title === field.title && labels === field.constraints?.choiceLabels) {
    return field
  }
  return {
    ...field,
    title,
    constraints: field.constraints
      ? { ...field.constraints, choiceLabels: labels ?? field.constraints.choiceLabels }
      : field.constraints,
  }
}

function localizeFields(
  fields: Record<string, FieldTemplate>,
  titles: Record<string, string> | undefined,
  choiceLabels: Record<string, Record<string, string>> | undefined,
): Record<string, FieldTemplate> {
  const next: Record<string, FieldTemplate> = {}
  for (const [name, field] of Object.entries(fields)) {
    next[name] = localizeField(field, titles, choiceLabels?.[name])
  }
  return next
}

export function nodeLocaleText(type: string, locale: CiciLocale): NodeLocaleText | undefined {
  return builtinNodeLocale[type]?.[locale]
}

export function localizeTemplate(template: NodeTemplate, locale: CiciLocale): NodeTemplate {
  const text = nodeLocaleText(template.type, locale)
  if (!text) {
    return template
  }
  const cached = localizedTemplates.get(template)?.[locale]
  if (cached) {
    return cached
  }
  const next: NodeTemplate = {
    ...template,
    title: text.title,
    description: text.description,
    category: text.category,
    inputs: localizeFields(template.inputs, text.inputs, text.choiceLabels),
    outputs: localizeFields(template.outputs, text.outputs, text.choiceLabels),
  }
  const bucket = localizedTemplates.get(template) ?? {}
  bucket[locale] = next
  localizedTemplates.set(template, bucket)
  return next
}

export function templateSearchText(template: NodeTemplate): string {
  const parts = [template.title, template.type, template.category, template.description, ...template.tags]
  for (const locale of ['zh', 'en'] as const) {
    const text = nodeLocaleText(template.type, locale)
    if (!text) {
      continue
    }
    parts.push(text.title, text.category, text.description)
  }
  for (const field of [...Object.values(template.inputs), ...Object.values(template.outputs)]) {
    parts.push(field.title, field.name)
  }
  return parts.join(' ').toLowerCase()
}

export function displayNodeTitle(node: CiciNode, template: NodeTemplate | undefined, locale: CiciLocale): string {
  if (!template) {
    return node.data.title
  }
  const defaults = new Set([template.title])
  for (const item of ['zh', 'en'] as const) {
    const text = nodeLocaleText(template.type, item)
    if (text) {
      defaults.add(text.title)
    }
  }
  if (!defaults.has(node.data.title)) {
    return node.data.title
  }
  return localizeTemplate(template, locale).title
}
