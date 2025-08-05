export interface ChartBrowserOptions {
  chartAlign: 'left' | 'right' | 'center'
  /** 示例数据集工具栏的位置。以图表盒子（上边界与“设置”按钮的上边界一致）为参考: `'inner'` 表示在盒子内，`'outer'` 表示在盒子外 */
  toolboxPosition: 'inner' | 'outer'
  /** 仅在 `toolboxPosition = 'outer'` 时生效, 表示工具栏上移的距离，默认为 50 (px) */
  toolboxOuterOffset: number
  /** OvizChart: 是否启用即时编译 */
  jit: boolean
  /** OvizChart: 是否在修改设置之后保持svg宽高 */
  keepSize: boolean
  // containerId?: string

  /** 是否展示图形的设置按钮 */
  showSettingButton: boolean
  /** 是否展示示例数据集选择按钮 */
  showDemoDataSelectionButton: boolean
  /** 是否展示示例数据集下载按钮 */
  showDemoDataDownloadButton: boolean
}

export interface VueChartComponentProps {
  browserOptions: ChartBrowserOptions
  render: () => void
}
