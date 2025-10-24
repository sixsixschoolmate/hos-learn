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
export const createFunctionObject = (code: string, filename: string) => {
  return new Function(`${code}\n//# sourceURL=${filename}`)
}

/** 在 Oviz 渲染之前执行一些准备工作 */
export const preRender = async (chart: BChart) => {
  // console.info('Run preRender at', new Date().toLocaleTimeString())
  await Promise.all([loadOvizAsync(), loadLodashAsync(), loadD3Async()])
  window.oviz.$preloads = {}
  chart.preloads.map(preload => {
    try {
      // 创建预加载模块
      const mod = createFunctionObject(preload.content + '\nreturn preload()', `preload-${preload.key}.js`)()
      window.oviz.$preloads[preload.key] = mod
      Object.defineProperty(window.oviz, preload.key, { value: mod })
    } catch (r) {
      console.error(`[0x2230] 解析预加载 ${preload.key} 时出错了`, r)
    }
  })

  window.oviz.$components = {}
  window.oviz.$editors = {}
  chart.components.forEach(comp => {
    const d = getOvizComponentCode(comp)
    try {
      // 创建组件模块
      const componentMod = createFunctionObject(d.componentClassBody, `component-${comp.name}.js`)()
      window.oviz.$components[d.componentClassName] = componentMod
      Object.defineProperty(window.oviz, d.componentClassName, { value: componentMod })
      // 创建编辑器模块
      const editorMod = createFunctionObject(d.defineEditorFunctionBody, `editor-${comp.name}.js`)()
      if (editorMod !== undefined) {
        window.oviz.$editors[d.defineEditorFunctionName] = editorMod
        Object.defineProperty(window.oviz, d.defineEditorFunctionName, { value: editorMod })
      }
    } catch (r) {
      console.error(`[0x2240] 解析组件 ${d.componentClassName} 时出错了`, r)
    }
  })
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
