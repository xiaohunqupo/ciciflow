import { describe, expect, it } from 'vitest'
import { detectPreviewKind, resolveFileValue } from '../src/preview/fileValue'
import { getLoadedPreviewLibraries, resetPreviewLibraries } from '../src/preview/loaders'
import { matchPreviewRenderer, builtinPreviewRenderers, mergePreviewRenderers } from '../src/preview/renderers'
import { pickPreviewValue } from '../src/runtime/previewValue'
import { clearPreviewThumbnails, getPreviewThumbnail } from '../src/preview/thumbnail'

describe('preview', () => {
  it('matches common file kinds from mime or extension', () => {
    expect(detectPreviewKind({ url: 'https://cdn.example/a.png', mime: 'image/png' })).toBe('image')
    expect(detectPreviewKind({ url: 'clip.mp3', name: 'clip.mp3', mime: 'audio/mpeg' })).toBe('audio')
    expect(detectPreviewKind({ url: 'clip.mp4', name: 'clip.mp4' })).toBe('video')
    expect(detectPreviewKind({ url: 'doc.pdf', mime: 'application/pdf' })).toBe('pdf')
    expect(detectPreviewKind({ url: 'notes.docx', name: 'notes.docx' })).toBe('docx')
    expect(detectPreviewKind({ url: 'sheet.xlsx', name: 'sheet.xlsx' })).toBe('xlsx')
    expect(detectPreviewKind({ url: 'table.csv', mime: 'text/csv' })).toBe('csv')
    expect(detectPreviewKind({ url: 'https://cdn.example/download?id=1', name: 'a.png' })).toBe('image')
    expect(detectPreviewKind({ url: 'blob:https://app/uuid', name: 'notes.docx' })).toBe('docx')
    expect(detectPreviewKind({ url: 'blob:https://app/uuid', name: 'sheet.xlsx' })).toBe('xlsx')
    expect(detectPreviewKind({ url: 'https://cdn.example/download', name: 'a.json', mime: 'application/json' })).toBe('json')
    expect(detectPreviewKind('data:image/png;base64,aaa')).toBe('image')
    expect(
      detectPreviewKind({
        url: 'data:application/pdf;base64,aaa',
        name: 'notes.docx',
        mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }),
    ).toBe('pdf')
    expect(detectPreviewKind({ url: 'legacy.xls', name: 'legacy.xls' })).toBe('file')
    expect(
      resolveFileValue({
        url: 'data:application/pdf;base64,aaa',
        name: 'a.docx',
        mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        size: 133012,
      }),
    ).toEqual({
      url: 'data:application/pdf;base64,aaa',
      name: undefined,
      mime: 'application/pdf',
      size: undefined,
    })
    expect(resolveFileValue({ url: 'data:application/pdf;base64,aaa', name: 'hello.pdf', mime: 'application/pdf', size: 12 })).toEqual({
      url: 'data:application/pdf;base64,aaa',
      name: 'hello.pdf',
      mime: 'application/pdf',
      size: 12,
    })
    expect(matchPreviewRenderer({ url: 'a.pdf', mime: 'application/pdf' }, builtinPreviewRenderers)?.id).toBe('pdf')
  })

  it('returns no thumbnail for unsupported files when rasterization is unavailable', async () => {
    clearPreviewThumbnails()
    await expect(getPreviewThumbnail({ url: 'legacy.xls', name: 'legacy.xls' })).resolves.toBeNull()
    await expect(getPreviewThumbnail({ url: 'clip.mp3', name: 'clip.mp3', mime: 'audio/mpeg' })).resolves.toBeNull()
  })

  it('does not load document libraries until a matching preview asks for them', () => {
    resetPreviewLibraries()
    expect(getLoadedPreviewLibraries()).toEqual([])
    matchPreviewRenderer({ url: 'photo.jpg', mime: 'image/jpeg' }, builtinPreviewRenderers)
    matchPreviewRenderer({ url: 'a.pdf', mime: 'application/pdf' }, builtinPreviewRenderers)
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
    expect(pickPreviewValue({ amount: 3 })).toBe(3)
  })
})
