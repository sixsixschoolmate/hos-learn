import { loadExternJsAsync } from '@bios/utils'
import { getOvizComponentCode } from './jit'
import { debounce } from 'lodash'

export const loadLodashAsync = async () => {
  if (!window.lodash) {
    window.lodash = (await import('lodash')).default
  }
}

// TODO 需用户手动启用 d3
export const loadD3Async = async () => {
  if (!window.d3) {
    window.d3 = (await import('d3')) as any
  }
}

export const loadOvizAsync = async () => {
  await loadExternJsAsync('/externs/oviz.js/index.js', 'Oviz')
  window.Oviz.event = window.Oviz.utils.event
}

/** 在 Oviz 渲染之前执行一些准备工作 */
export const preRender = async (chart: BChart) => {
  await Promise.all([loadOvizAsync(), loadLodashAsync(), loadD3Async()])
  const preloads = {} as Record<string, any>
  chart.preloads.map(preload => {
    const fun = new Function(preload.content + '\nreturn preload()')
    preloads[preload.key] = fun()
  })
  window.oviz.$preloads = preloads
  Object.assign(window.oviz, preloads)

  const components: SARecord = {}
  const editordefs: SARecord = {}
  chart.components.forEach(comp => {
    const d = getOvizComponentCode(comp)
    try {
      components[d.componentClassName] = new Function(d.componentClassBody)()
      const fn = new Function(d.defineEditorFunctionBody)()
      if (fn !== undefined) editordefs[d.defineEditorFunctionName] = fn
    } catch (r) {
      console.error(`[0x2240] 解析组件 ${d.componentClassName} 时出错了`, r)
    }
  })

  window.oviz.$editors = editordefs
  window.oviz.$components = components
  Object.assign(window.oviz, components)
  Object.assign(window.oviz, editordefs)
}

export const usePreRender = (chart: BChart) => {
  const running = ref<boolean>()
  const prepared = computed(() => running.value === false)
  const run = async () => {
    running.value = true
    await preRender(chart)
    running.value = false
  }
  run()
  const debouncedRun = debounce(run, 1000)
  watch(() => chart, debouncedRun, { deep: true })
  return { running, prepared, run }
}
