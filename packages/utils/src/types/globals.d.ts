declare global {
  // 空值相关类型的扩展
  type Nillable<T> = T | null | undefined
  // 更多字典类型
  type SRecord<T> = Record<string, T>
  type SARecord = SRecord<any>
  type SBRecord = SRecord<boolean>
  type SNRecord = SRecord<number>
  type SSRecord = SRecord<string>
  type NRecord<T> = Record<number, T>
  type NBRecord = Record<number, boolean>
  type NSRecord = Record<number, string>
  type LVRecord<V = string | number> = { label: string; value: V }
  /** CSS 样式字典 */
  type StyleData = import('vue').CSSProperties
  /** 多个 CSS 样式字典的打包 */
  type StyleDataSet = Record<string, StyleData>

  // window
  interface Window {
    bios: any
  }
}

declare module '*.png' {
  const image: string
  export default image
}

declare module '*.jpg' {
  const image: string
  export default image
}

export {}
