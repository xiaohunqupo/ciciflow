/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
}

export const COLLAPSED_IN = '__collapsed_in'
export const COLLAPSED_OUT = '__collapsed_out'
export const DRAG_HANDLE_CLASS = 'cici-drag-handle'
