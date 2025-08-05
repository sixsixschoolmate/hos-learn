import { saveAs } from 'file-saver'

export const saveOvizSVG = (ovid: string) => {
  const doc = document.getElementById(ovid)
  if (doc !== null) {
    const svgContainerClone = doc.cloneNode(true) as HTMLElement
    const svgBlob = new Blob([svgContainerClone.innerHTML], {
      type: 'image/svg+xml;charset=utf-8',
    })
    saveAs(svgBlob, `oviz-${ovid}.svg`)
  }
}
