/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

export function parseCsv(text: string, limit = 50): string[][] {
  const rows: string[][] = []
  let current = ''
  let row: string[] = []
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        current += '"'
        index += 1
      } else if (char === '"') {
        quoted = false
      } else {
        current += char
      }
      continue
    }
    if (char === '"') {
      quoted = true
    } else if (char === ',') {
      row.push(current)
      current = ''
    } else if (char === '\n') {
      row.push(current)
      rows.push(row)
      row = []
      current = ''
      if (rows.length >= limit) {
        return rows
      }
    } else if (char !== '\r') {
      current += char
    }
  }
  if (current || row.length) {
    row.push(current)
    rows.push(row)
  }
  return rows.slice(0, limit)
}
