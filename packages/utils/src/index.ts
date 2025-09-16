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

/**
 * 展示或保存 JSON 数据
 * @param data 要展示/保存的数据
 * @param openInTab 是否在新标签页展示（true，默认），false 时直接下载
 */
export const viewJsonData = (data: any, mode: 'download' | 'print', downloadAs?: string) => {
  mode = mode ?? 'print'
  if (mode === 'download') {
    const jsonStr = JSON.stringify(data, null, 2)
    // 直接下载 JSON 文件
    const blob = new Blob([jsonStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = downloadAs ?? 'data.json'
    document.body.appendChild(a)
    a.click()
    setTimeout(() => {
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }, 100)
  } else if (mode === 'print') {
    const jsonStr = JSON.stringify(data, null, 2)
    // 新标签页展示
    const html = `
      <!doctype html>
      <title>JSON Viewer</title>
      <link rel="stylesheet"
            href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism.min.css">
      <style>
        body{margin:0;padding:2rem;font-family:Consolas,Monaco,monospace}
        .download-btn{position:fixed;top:16px;right:32px;z-index:10;padding:8px 16px;background:#ffd600;color:#333;border:none;border-radius:4px;font-weight:bold;cursor:pointer;box-shadow:0 2px 8px #0001;}
        .download-btn:hover{background:#ffe066;}
      </style>
      <button class="download-btn" onclick="downloadJSON()">保存为 JSON 文件</button>
      <pre><code class="language-json">${jsonStr}</code></pre>
  
      <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-core.min.js"><\/script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-json.min.js"><\/script>
      <script>
        function downloadJSON() {
          const blob = new Blob([${JSON.stringify(jsonStr)}], {type: 'application/json'})
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'data.json'
          document.body.appendChild(a)
          a.click()
          setTimeout(() => {
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
          }, 100)
        }
      <\/script>
    `
    const tab = window.open('', '_blank')
    if (tab) {
      tab.document.write(html)
      tab.document.close()
    }
  }
}

export const getRouteQueryParam = (name: string) => {
  const queryString = window.location.search
  const urlParams = new URLSearchParams(queryString)
  return urlParams.get(name)
}
