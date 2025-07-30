import '@bios/interfaces/globals'

/** 给数值/字符串或者空值加上px单位后缀，返回空或者带px单位的字符串 */
export const px = (n: Nillable<number | string>) => {
  if (n === undefined || n === null) return undefined
  return typeof n === 'number' ? `${n}px` : n
}

/** 拼接 calc 字符串，例如给定 `'100vw'` 和 `20`, 返回 `'calc(100vw - 20px)'` */
export const mcalc = (base: string, n: number) => `calc(${base} - ${px(n)})`

/** css 的一些简单工具 */
export default { px, mcalc }
