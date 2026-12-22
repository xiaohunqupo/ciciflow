/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FieldInstance, FieldTemplate } from './field'

export type NodeKind = 'cici' | 'notes' | 'preview' | 'connector'
export type RunStatus = 'idle' | 'running' | 'success' | 'error'

export interface NodeTemplate {
  type: string
  title: string
  description: string
  category: string
  tags: string[]
  version: string
  kind?: NodeKind
  preview?: boolean
  inputs: Record<string, FieldTemplate>
  outputs: Record<string, FieldTemplate>
}

export interface CiciNodeData extends Record<string, unknown> {
  type: string
  title: string
  version: string
  kind: NodeKind
  inputs: Record<string, FieldInstance>
  outputs: Record<string, FieldInstance>
  collapsed: boolean
  notes?: string
  extra?: Record<string, unknown>
  preview?: boolean
  runStatus?: RunStatus
  runMessage?: string
  runProgress?: number
  previewValue?: unknown
}

export interface CiciNode {
  id: string
  type: NodeKind
  position: { x: number; y: number }
  data: CiciNodeData
  selected?: boolean
  dragHandle?: string
}

export interface CiciEdgeData extends Record<string, unknown> {
  color?: string
  count?: number
  underlyingIds?: string[]
}

export interface CiciEdge {
  id: string
  source: string
  target: string
  sourceHandle?: string | null
  targetHandle?: string | null
  type?: string
  label?: string
  selected?: boolean
  data?: CiciEdgeData
  style?: Record<string, string>
  class?: string
}

export interface GraphIssue {
  id: string
  nodeId?: string
  fieldName?: string
  message: string
}
