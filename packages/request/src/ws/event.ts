let globalTimeout: ReturnType<typeof setTimeout> | undefined

type ClickHandler = (_ev?: MouseEvent) => void
type Options = {
  event?: MouseEvent
  click?: ClickHandler
  dblclick?: ClickHandler
  delay?: number
}

/** 同时处理单击和双击事件，但是单击事件会有默认400ms的延迟 */
export const hanldeMouseClickEvent = (options: Options) => {
  const { event, click, dblclick, delay } = options
  if (globalTimeout) {
    clearTimeout(globalTimeout)
    globalTimeout = undefined
    if (dblclick) dblclick(event)
    return
  }
  globalTimeout = setTimeout(() => {
    globalTimeout = undefined
    if (click) click(event)
  }, delay ?? 400)
}

const EVENTS = [
  'FS:upload-success',
  'openStepSettings',
  'openEdgeContextMenu',
  'closeEdgeContextMenu',
  'openNodeContextMenu',
  'closeNodeContextMenu',
] as const
type EventName = (typeof EVENTS)[number]

class EventEmitter {
  private listeners: Record<string, Function[]> = {}
  on(event: EventName, listener: Function) {
    if (!this.listeners[event]) this.listeners[event] = []
    this.listeners[event].push(listener)
  }
  off(event: EventName, listener?: Function) {
    if (!this.listeners[event]) return
    if (!listener) this.listeners[event] = []
    else this.listeners[event] = this.listeners[event].filter(l => l !== listener)
  }
  emit(event: EventName, ...args: any[]) {
    if (!this.listeners[event]) return
    this.listeners[event].forEach(listener => listener(...args))
  }
}

export const eventEmitter = new EventEmitter()
