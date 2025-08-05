import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mcalc } from '@bios/utils/css'

const dlc = {
  /** 左侧菜单展开时的宽度 */
  MENU_EXPANDED_WIDTH: 240,
  /** 左侧菜单收起时的宽度 */
  MENU_COLLAPSED_WIDTH: 56,
  /** 顶部导航栏高度（带上下空白边距，菜单标题也将使用这个高度） */
  MENU_HEADER_HEIGHT: 50,
  /** 顶部导航栏高度（不带上下空白边距） */
  NAVI_HEIGHT: 44,
  /** 顶部导航栏左空白边距（主体也将使用这个左边距） */
  NAVI_MARGIN_LEFT: 8,
  /** 顶部导航栏右空白边距（主体也将使用这个右边距） */
  NAVI_MARGIN_RIGHT: 8,
  /** 主体区域内边距 */
  CONTENT_PADDING: 12,
  /** n-card标题的默认高度 */
  NCARD_TITLE_HEIGHT: 73,
  /** n-card底部默认边距 */
  NCARD_BOTTOM_MARGIN: 20,
  /** n-data-table默认表头高度 */
  NDATATABLE_THEAD_HEIGHT: 47,
}

export const defaultLayoutConf = dlc
export const useDefaultLayoutStore = defineStore(
  'default-layout',
  () => {
    const topboxMx = dlc.NAVI_MARGIN_LEFT + dlc.NAVI_MARGIN_RIGHT

    const isSiderCollapsed = ref(false)
    // 左侧边栏宽度
    const siderWidth = computed(() => (isSiderCollapsed.value ? dlc.MENU_COLLAPSED_WIDTH : dlc.MENU_EXPANDED_WIDTH))
    // 右侧顶部工具栏宽度
    const topboxWidth = computed(() => mcalc('100vw', siderWidth.value + topboxMx))
    // 右侧主体内容区域宽度
    const borderX = 2
    const contentWidth = computed(() => mcalc('100vw', siderWidth.value + topboxMx + dlc.CONTENT_PADDING * 2 + borderX))

    return {
      /** 左侧主菜单是否处于折叠状态 */
      isSiderCollapsed,
      /** 左侧主菜单当前宽度 */
      siderWidth,
      /** 右侧顶部工具栏宽度 */
      topboxWidth,
      /** 右侧主体内容区域宽度 */
      contentWidth,
    }
  },
  {
    persist: {
      key: 'bios-layout-store',
      storage: localStorage,
      pick: ['isSiderCollapsed'],
    },
  }
)
