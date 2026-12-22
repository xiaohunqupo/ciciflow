/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { Component } from 'vue'
import type { FieldTemplate, FieldType, FieldTypeMap } from './field'
import type { CiciNode, NodeTemplate } from './node'
import type { PreviewRenderer } from './preview'

export type TypeCompatibility = (source: FieldType, target: FieldType) => boolean
export type FieldValidator = (template: FieldTemplate, value: unknown) => string | null
export type TemplateResolver = (node: CiciNode, base: NodeTemplate) => NodeTemplate

export interface CiciExtensions {
  fieldTypes?: FieldTypeMap
  fieldWidgets?: Record<string, Component>
  nodeViews?: Record<string, Component>
  resolveTemplate?: TemplateResolver
  typeCompatibility?: TypeCompatibility
  validateField?: FieldValidator
  previewRenderers?: PreviewRenderer[]
}
