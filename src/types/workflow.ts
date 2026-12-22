/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { CiciEdge, CiciNode } from './node'

export const WORKFLOW_SCHEMA_VERSION = 1

export interface ExposedField {
  nodeId: string
  fieldName: string
}

export interface WorkflowViewport {
  x: number
  y: number
  zoom: number
}

export interface Workflow {
  schemaVersion: number
  name: string
  description: string
  nodes: CiciNode[]
  edges: CiciEdge[]
  viewport: WorkflowViewport
  exposedFields: ExposedField[]
}

export interface WorkflowLoadResult {
  workflow: Workflow
  warnings: string[]
}
