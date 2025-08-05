/**
 * 注册编辑器需要用到的 vue 组件
 */
import type { App } from 'vue'

import ColorPicker from './ColorPicker.vue'
import SampleFilter from './SampleFilter.vue'
import MetaInfo from './MetaInfo.vue'
// import Reorder from './Reorder.vue'
// import ReorderSample from './ReorderSample.vue'

/** 此函数未被调用 */
export function registerEditorOptionalComponents(app: App<Element>) {
  app.component('ColorPicker', ColorPicker)
  // 用于 oviz editor 的 vue 组件命名格式：E-
  app.component('EColorPicker', ColorPicker)
  app.component('SampleFilter', SampleFilter)
  app.component('MetaInfo', MetaInfo)
  // app.component('Reorder', Reorder)
  // app.component('ReorderSample', ReorderSample)
}
