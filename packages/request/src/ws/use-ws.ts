type Options = {
  autoClose?: boolean
  maxConnectionSeconds?: number
  timeout?: number
}

/**
 * @param url websocket url
 * @param options.autoClose 是否自动关闭，默认 true
 * @param options.maxConnectionSeconds websocket 自动关闭时间，默认 10 分钟，单位毫秒
 * @param options.timeout websocket 连接超时时间，默认 5 秒，单位毫秒
 * @returns
 */
export const useWebSocket = (url: string, options?: Options) => {
  //@ts-ignore
  const prefix = import.meta.env.MODE === 'development' ? 'ws' : 'wss'
  const ws = new WebSocket(`${prefix}://${window.location.host}/${url}`)

  const timer = setTimeout(() => ws.close(), options?.timeout ?? 5000)
  ws.onopen = () => clearTimeout(timer)
  ws.onerror = () => clearTimeout(timer)
  ws.onclose = () => clearTimeout(timer)

  if (options?.autoClose ?? true) {
    const autoCloseTimer = setTimeout(() => {
      ws.close()
      clearTimeout(autoCloseTimer)
    }, options?.maxConnectionSeconds ?? 600000)
  }
  return ws
}
