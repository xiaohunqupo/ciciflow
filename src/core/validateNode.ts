/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FieldTemplate } from '../types/field'
import type { CiciEdge, CiciNode, GraphIssue, NodeTemplate } from '../types/node'
import { incomingEdges } from './graph'

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === ''
}

export function validateFieldValue(template: FieldTemplate, value: unknown): string | null {
  if (isEmpty(value)) {
    return template.required ? `${template.title} 为必填项` : null
  }
  if (template.type.name === 'Integer') {
    if (typeof value !== 'number' || !Number.isInteger(value)) {
      return `${template.title} 必须是整数`
    }
  }
  if (template.type.name === 'Float' || template.type.name === 'Integer') {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return `${template.title} 必须是数字`
    }
    if (template.constraints?.min != null && value < template.constraints.min) {
      return `${template.title} 不能小于 ${template.constraints.min}`
    }
    if (template.constraints?.max != null && value > template.constraints.max) {
      return `${template.title} 不能大于 ${template.constraints.max}`
    }
  }
  if (template.type.name === 'Boolean' && typeof value !== 'boolean') {
    return `${template.title} 必须是布尔值`
  }
  if (template.type.name === 'Enum' && template.constraints?.choices) {
    if (typeof value !== 'string' || !template.constraints.choices.includes(value)) {
      return `${template.title} 不是有效选项`
    }
  }
  if (template.type.name === 'Json' && typeof value === 'string') {
    try {
      JSON.parse(value)
    } catch {
      return `${template.title} 不是合法 JSON`
    }
  }
  return null
}

export function validateNode(
  node: CiciNode,
  template: NodeTemplate | undefined,
  edges: CiciEdge[],
): GraphIssue[] {
  const issues: GraphIssue[] = []
  if (!template) {
    issues.push({
      id: `${node.id}:missing-template`,
      nodeId: node.id,
      message: `未知节点类型 ${node.data.type}`,
    })
    return issues
  }
  if (node.data.runStatus === 'error' && node.data.runMessage) {
    issues.push({
      id: `${node.id}:run`,
      nodeId: node.id,
      message: node.data.runMessage,
    })
  }
  for (const field of Object.values(template.inputs)) {
    const connected = incomingEdges(edges, node.id, field.name).length > 0
    if (connected) {
      continue
    }
    const value = node.data.inputs[field.name]?.value
    const error = validateFieldValue(field, value)
    if (error) {
      issues.push({
        id: `${node.id}:${field.name}`,
        nodeId: node.id,
        fieldName: field.name,
        message: `${node.data.title}: ${error}`,
      })
    }
  }
  return issues
}
