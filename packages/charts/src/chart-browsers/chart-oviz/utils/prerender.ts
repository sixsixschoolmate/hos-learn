import { loadExternJsAsync } from '@bios/utils'
import { getOvizComponentCode } from './jit'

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

/** 创建一个函数对象。
 * 在代码字符串末尾添加了 `//# sourceURL=...` 注释。
 * 让浏览器开发者工具将动态生成的代码识别为一个虚拟文件，并在出错时提供更精确的定位。*/
const createFunctionObject = (code: string, filename: string) => {
  return new Function(`${code}\n//# sourceURL=${filename}`)
}

/** 在 Oviz 渲染之前执行一些准备工作 */
export const preRender = async (chart: BChart) => {
  // console.info('Run preRender at', new Date().toLocaleTimeString())
  await Promise.all([loadOvizAsync(), loadLodashAsync(), loadD3Async()])
  const preloads = {} as Record<string, any>
  chart.preloads.map(preload => {
    const fun = createFunctionObject(preload.content + '\nreturn preload()', `preload-${preload.key}.js`)
    preloads[preload.key] = fun()
  })
  window.oviz.$preloads = preloads
  Object.assign(window.oviz, preloads)

  const components: SARecord = {}
  const editordefs: SARecord = {}
  chart.components.forEach(comp => {
    const d = getOvizComponentCode(comp)
    try {
      components[d.componentClassName] = createFunctionObject(d.componentClassBody, `component-${comp.name}.js`)()
      const fn = createFunctionObject(d.defineEditorFunctionBody, `editor-${comp.name}.js`)()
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
  return { running, prepared, run }
}
