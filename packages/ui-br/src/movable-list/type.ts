import type { VNode } from 'vue'

export interface OrderableFormColumn {
  /** 对象项目的哪一个属性 */
  key: string
  /** 显示在顶部的标签 */
  label?: string
  labelPos?: 'left' | 'center' | 'right'
  /** 鼠标移入标签时显示的提示 */
  tooltip?: string
  /** 输入组件类型 */
  el: 'input' | 'input-number' | 'switch' | 'select' | VNode
  /** 输入组件的附加属性，例如选择器的选项数据，数值输入器的最大最小值 */
  elProps?: Record<string, any>
  /** 双向传递数据的属性 */
  modelKey?: string
  /** 新建项目时的默认值 */
  default?: any
  /** 输入组件宽度 */
  span?: number
}
