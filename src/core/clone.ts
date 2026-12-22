/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

export function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}
