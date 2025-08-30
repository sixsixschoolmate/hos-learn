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

/** 在新标签页中查看 JSON 数据 */
export const viewJSONDataInNewTab = (data: any) => {
  // 1. 格式化 JSON（2 空格缩进）
  const jsonStr = JSON.stringify(data, null, 2)
  // 2. 构造一个完整 HTML：高亮 + 可折叠
  const html = `
    <!doctype html>
    <title>JSON Viewer</title>
    <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism.min.css">
    <style>body{margin:0;padding:2rem;font-family:Consolas,Monaco,monospace}</style>
    <pre><code class="language-json">${jsonStr}</code></pre>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-core.min.js"><\/script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-json.min.js"><\/script>
  `
  // 3. 打开新标签页并写入 HTML
  const tab = window.open('', '_blank')
  if (tab) {
    tab.document.write(html)
    tab.document.close()
  }
}
