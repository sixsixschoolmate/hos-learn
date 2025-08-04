import { has, get } from 'lodash'

// TODO: replace with loadExternJsAsync
export async function loadPhylocanvasGL<T = any>(path: string) {
  const key = 'phylocanvas'
  if (has(window, key)) return get(window, key) as T
  try {
    const script = document.createElement('script')
    script.src = path
    const originalWarn = console.warn
    console.warn = () => {}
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
