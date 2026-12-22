/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import { inject, type InjectionKey, type Ref } from 'vue'
import type { FieldTypeMap } from '../types/field'
import type { CiciEdge, CiciNode, GraphIssue } from '../types/node'
import type { ExposedField } from '../types/workflow'
import type { TemplateRegistry } from '../core/templates'

export interface CiciContext {
  registry: TemplateRegistry
  fieldTypes: FieldTypeMap
  nodes: Ref<CiciNode[]>
  edges: Ref<CiciEdge[]>
  issues: Ref<GraphIssue[]>
  exposedFields: Ref<ExposedField[]>
  readonly: Ref<boolean>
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
