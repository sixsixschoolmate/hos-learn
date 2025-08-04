import { has, get } from 'lodash'

/** 从 /externjs 下异步加载第三方包 */
export async function loadExternJsAsync<T = any>(path: string, key: string, depressWarn = false) {
  if (has(window, key)) return get(window, key) as T
  try {
    const script = document.createElement('script')
    script.src = path
    const originalWarn = console.warn
    if (depressWarn) {
      console.warn = () => {}
    }
    await new Promise((resolve, reject) => {
      script.onload = resolve
      script.onerror = reject
      document.head.appendChild(script)
    })
    console.warn = originalWarn
  } catch (error) {
    console.error('[loadScriptAsync] Failed to load script:', error)
  }
  return get(window, key) as T
}
