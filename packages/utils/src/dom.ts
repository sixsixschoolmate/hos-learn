//@ts-ignore
import { svgAsPngUri, SaveSVGOptions } from 'save-svg-as-png'

/** Convert data URL to Blob instance */
export function dataUrlToBlob(dataUrl: string) {
  const result = dataUrl.match(/data:(.+);/)
  if (result === null) {
    throw new Error('invalid data URL')
  }
  const base64 = dataUrl.split(',')[1]
  const binStr = atob(base64)
  const u8a = new Uint8Array(binStr.length)
  let p = binStr.length
  while (p) {
    p -= 1
    const n = binStr.codePointAt(p)
    if (n === undefined) {
      throw new Error(`invalid character: ${binStr[p]}`)
    }
    u8a[p] = n
  }
  return new Blob([u8a], { type: result[1] })
}

/** Convert SVG HTML Element to Blob instance */
export function convertSVGToBlob(svg: SVGElement, options?: SaveSVGOptions) {
  return new Promise<Blob>((resolve, reject) => {
    try {
      svgAsPngUri(svg, options ?? {}, async (uri: string) => {
        resolve(dataUrlToBlob(uri))
      })
    } catch (reason) {
      reject(reason)
    }
  })
}
