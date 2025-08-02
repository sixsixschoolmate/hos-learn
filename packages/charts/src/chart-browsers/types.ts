/** 可视化浏览器的使用场景 */
export type ChartBrowserScene = 'default' | 'edit_report' | 'report' | 'chart_detail' | 'create_chart'

// ViewerOptions
export interface ChartBrowserOptions {
  jit?: boolean
  containerId?: string
  chartAlign?: 'left' | 'right' | 'center'
  scene?: ChartBrowserScene
  keepSize?: boolean
  toolboxPosition?: 'inner' | 'outer'
  toolboxOuterOffset?: number
}
