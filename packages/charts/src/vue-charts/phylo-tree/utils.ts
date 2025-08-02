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
