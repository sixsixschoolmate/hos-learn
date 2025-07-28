import type { HTMLAttributes, VNode } from 'vue'

export type KeyType = string | number

export type MenuOption = {
  key: KeyType
  /** 展示为一条分隔线 */
  type?: 'divider'
  attrs?: HTMLAttributes
  /** 菜单项的图标组件 */
  icon?: VNode
  /** 菜单项应显示的标题 */
  label: string
  /** 点击菜单项应跳转的页面URL */
  goto?: string
  /** 子菜单列表 */
  children?: MenuOption[]
}
