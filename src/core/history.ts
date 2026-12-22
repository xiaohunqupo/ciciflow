/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { CiciEdge, CiciNode } from '../types/node'
import type { ExposedField } from '../types/workflow'
import { cloneData } from './clone'

export interface EditorSnapshot {
  nodes: CiciNode[]
  edges: CiciEdge[]
  exposedFields: ExposedField[]
}

export function cloneSnapshot(snapshot: EditorSnapshot): EditorSnapshot {
  return cloneData(snapshot)
}

export class HistoryStack {
  private past: EditorSnapshot[] = []
  private future: EditorSnapshot[] = []

  push(snapshot: EditorSnapshot): void {
    this.past.push(cloneSnapshot(snapshot))
    if (this.past.length > 100) {
      this.past.shift()
    }
    this.future = []
  }

  undo(current: EditorSnapshot): EditorSnapshot | null {
    const previous = this.past.pop()
    if (!previous) {
      return null
    }
    this.future.push(cloneSnapshot(current))
    return previous
  }

  redo(current: EditorSnapshot): EditorSnapshot | null {
    const next = this.future.pop()
    if (!next) {
      return null
    }
    this.past.push(cloneSnapshot(current))
    return next
  }
}
