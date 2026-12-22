import { describe, expect, it } from 'vitest'
import { detectPreviewKind } from '../src/preview/fileValue'
import { getLoadedPreviewLibraries, resetPreviewLibraries } from '../src/preview/loaders'
import { matchPreviewRenderer, builtinPreviewRenderers, mergePreviewRenderers } from '../src/preview/renderers'
import { pickPreviewValue } from '../src/runtime/previewValue'

describe('preview', () => {
  it('matches common file kinds from mime or extension', () => {
    expect(detectPreviewKind({ url: 'https://cdn.example/a.png', mime: 'image/png' })).toBe('image')
    expect(detectPreviewKind({ url: 'clip.mp3', name: 'clip.mp3', mime: 'audio/mpeg' })).toBe('audio')
    expect(detectPreviewKind({ url: 'clip.mp4', name: 'clip.mp4' })).toBe('video')
    expect(detectPreviewKind({ url: 'doc.pdf', mime: 'application/pdf' })).toBe('pdf')
    expect(detectPreviewKind({ url: 'notes.docx', name: 'notes.docx' })).toBe('docx')
    expect(detectPreviewKind({ url: 'sheet.xlsx', name: 'sheet.xlsx' })).toBe('xlsx')
    expect(detectPreviewKind({ url: 'table.csv', mime: 'text/csv' })).toBe('csv')
    expect(matchPreviewRenderer({ url: 'a.pdf', mime: 'application/pdf' }, builtinPreviewRenderers)?.id).toBe('pdf')
  })

  it('does not load document libraries until a matching preview asks for them', () => {
    resetPreviewLibraries()
    expect(getLoadedPreviewLibraries()).toEqual([])
    matchPreviewRenderer({ url: 'photo.jpg', mime: 'image/jpeg' }, builtinPreviewRenderers)
    expect(getLoadedPreviewLibraries()).toEqual([])
  })

  it('lets a host renderer override a builtin match', () => {
    const host = {
      id: 'pdf',
      match: (value: unknown) => Boolean(value && typeof value === 'object' && 'url' in value),
      component: { name: 'HostPdfPreview' } as never,
    }
    const matched = matchPreviewRenderer(
      { url: 'a.pdf', mime: 'application/pdf' },
      mergePreviewRenderers([host]),
    )
    expect(matched?.id).toBe('pdf')
    expect(matched?.component).toBe(host.component)
  })

  it('picks file and table preview payloads', () => {
    expect(pickPreviewValue({ file: { url: 'a.pdf', mime: 'application/pdf' } })).toEqual({
      url: 'a.pdf',
      mime: 'application/pdf',
    })
    expect(pickPreviewValue({ table: { queryId: 'q1' } })).toEqual({ queryId: 'q1' })
  })
})
