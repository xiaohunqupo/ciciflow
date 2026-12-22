/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { Component } from 'vue'

export interface PreviewRenderer {
  id: string
  match: (value: unknown) => boolean
  load?: () => Promise<void>
  component: Component
}
