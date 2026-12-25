/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import { inject, type Component, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import type { FieldTypeMap } from '../types/field'
import type { CiciEdge, CiciNode, GraphIssue, NodeTemplate } from '../types/node'
import type { ExposedField } from '../types/workflow'
import type { PreviewRenderer } from '../types/preview'
import type { TemplateRegistry } from '../core/templates'
import type { CiciLocale } from '../core/nodeLocale'

export interface CiciContext {
  registry: TemplateRegistry
  fieldTypes: ComputedRef<FieldTypeMap>
  fieldWidgets: ComputedRef<Record<string, Component>>
  nodeViews: ComputedRef<Record<string, Component>>
  previewRenderers: ComputedRef<PreviewRenderer[]>
  nodes: Ref<CiciNode[]>
  edges: Ref<CiciEdge[]>
  issues: Ref<GraphIssue[]>
  exposedFields: Ref<ExposedField[]>
  readonly: Ref<boolean>
  locale: ComputedRef<CiciLocale>
  resolveNodeTemplate: (node: CiciNode) => NodeTemplate | undefined
  displayTemplate: (template: NodeTemplate) => NodeTemplate
  displayNodeTitle: (node: CiciNode) => string
  updateField: (nodeId: string, fieldName: string, value: unknown) => void
  resetField: (nodeId: string, fieldName: string) => void
  toggleCollapsed: (nodeId: string) => void
  toggleExposed: (nodeId: string, fieldName: string) => void
  renameNode: (nodeId: string, title: string) => void
  isConnected: (nodeId: string, fieldName: string) => boolean
  fieldError: (nodeId: string, fieldName: string) => string | undefined
}

export const ciciContextKey: InjectionKey<CiciContext> = Symbol('cici-context')

export function useCiciContext(): CiciContext {
  const context = inject(ciciContextKey)
  if (!context) {
    throw new Error('Cici context is missing')
  }
  return context
}
