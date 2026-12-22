/// <reference types="vite/client" />

declare module 'pdfjs-dist/build/pdf.worker.min.mjs?url' {
  const src: string
  export default src
}

declare module 'mammoth' {
  export function convertToHtml(input: { arrayBuffer: ArrayBuffer }): Promise<{ value: string }>
}

declare module 'exceljs' {
  export class Workbook {
    xlsx: { load(data: ArrayBuffer): Promise<void> }
    worksheets: Array<{
      eachRow(options: { includeEmpty: boolean }, cb: (row: { values: unknown }, rowNumber: number) => void): void
    }>
  }
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}
