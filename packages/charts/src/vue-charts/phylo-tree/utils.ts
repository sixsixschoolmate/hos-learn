import saveAs from 'file-saver'

export function isGrayColor(colorCode: string): boolean {
  const regex = /^#([0-9a-fA-F]{3}){1,2}$/
  if (!regex.test(colorCode)) return false
  const red = parseInt(colorCode.substring(1, 3), 16)
  const green = parseInt(colorCode.substring(3, 5), 16)
  const blue = parseInt(colorCode.substring(5, 7), 16)
  return red === green && green === blue
}

export function hexColorToNumber(colorCode: string): number {
  const hex = colorCode.substring(1) // 去掉颜色代码前面的 #
  return parseInt(hex, 16)
}

export function generateRandomColors(count: number, excludeColors: string[] = []): string[] {
  const letters = '0123456789ABCDEF'
  const colors: string[] = []
  while (colors.length < count) {
    let color = '#'
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)]
    }
    if (!excludeColors.includes(color) && !isGrayColor(color)) {
      colors.push(color)
    }
  }
  return colors
}

export function generateRandomColorsForNjTree(count: number) {
  const colors = generateRandomColors(count, ['#FF0000'])
  // return colors.sort((a, b) => hexColorToNumber(a) - hexColorToNumber(b))
  return colors
}

export const exportTreeAsPng = (treeRef: Ref<any>) => {
  const filename = 'phyloTree.png'
  const img = new Image()
  img.src = treeRef.value?.exportPNG()
  img.onload = function () {
    let width = img.width
    let height = img.height
    let canvas = document.createElement('canvas')
    let ctx = canvas.getContext('2d')!
    canvas.width = width
    canvas.height = height
    // 将源图片复制到画布上
    ctx.drawImage(img, 0, 0, width, height)
    // 获取画布的像素信息
    let imageData = ctx.getImageData(0, 0, width, height)
    let data = imageData.data
    // 对像素集合中的单个像素进行循环，每个像素是由4个通道组成，所以要注意
    let i = 0
    while (i < data.length) {
      data[i++] // r
      data[i++] // g
      data[i++] // b
      let a = data[i++]
      if (a === 0) {
        data[i - 4] = 255
        data[i - 3] = 255
        data[i - 2] = 255
        data[i - 1] = 255
      }
    }
    ctx.putImageData(imageData, 0, 0)
    let imgType = 'png'
    let imgData = canvas.toDataURL(imgType)
    const binaryData = atob(imgData.split(',')[1])
    const uint8Array = new Uint8Array(binaryData.length)
    for (let i = 0; i < binaryData.length; i++) {
      uint8Array[i] = binaryData.charCodeAt(i)
    }

    saveAs(new Blob([uint8Array], { type: 'image/png' }), filename)
    treeRef.value!.redraw()
  }
}
