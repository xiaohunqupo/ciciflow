/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FieldInstance } from '../types/field'
import type { CiciNode, NodeTemplate } from '../types/node'
import { createId, DRAG_HANDLE_CLASS } from './ids'

function instancesFrom(fields: NodeTemplate['inputs']): Record<string, FieldInstance> {
  const result: Record<string, FieldInstance> = {}
  for (const field of Object.values(fields)) {
    result[field.name] = {
      name: field.name,
      value: field.stateful ? field.default : undefined,
    }
  }
  return result
}

export function buildNode(
  template: NodeTemplate,
  position: { x: number; y: number },
  id = createId(template.type),
): CiciNode {
  return {
    id,
    type: template.kind ?? 'cici',
    position,
    dragHandle: `.${DRAG_HANDLE_CLASS}`,
    data: {
      type: template.type,
      title: template.title,
      version: template.version,
      kind: template.kind ?? 'cici',
      inputs: instancesFrom(template.inputs),
      outputs: instancesFrom(template.outputs),
      collapsed: false,
      notes: template.kind === 'notes' ? '' : undefined,
      preview: template.preview ?? template.kind === 'preview',
      runStatus: 'idle',
    },
  }
}
