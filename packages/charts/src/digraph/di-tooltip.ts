import { entries, set } from 'lodash'
import type { CSSProperties } from 'vue'

export type DiTooltip = HTMLDivElement & {
  width: number
  height: number
  target: Element
  show: (event?: PointerEvent) => void
  hide: () => void
  remove: () => void // prototype
  setContent: (v: string) => void
}

type Options = {
  width?: number
  height?: number
  style?: CSSProperties
}

export type DiTooltipOptions = Options

const defaultOptions: Required<Options> = {
  width: 240,
  height: 80,
  style: {
    backgroundColor: '#ddd',
    border: '1px #666 solid',
    borderRadius: '4px',
    padding: '8px',
  },
}

export const getDiTooltip = (el: Element, options?: Options) => {
  const opts = { ...defaultOptions, ...options }

  const div = document.createElement('div') as DiTooltip
  div.width = opts.width
  div.height = opts.height
  div.target = el

  const bcr = el.getBoundingClientRect()

  div.style.width = `${div.width}px`
  div.style.height = `${div.height}px`
  div.style.position = 'fixed'
  div.style.left = `${bcr.right}px`
  div.style.top = `${bcr.bottom}px`
  div.style.display = 'none'

  entries(opts.style).forEach(([k, v]) => set(div.style, k, v))
  document.body.appendChild(div)

  const updatePos = (ev?: PointerEvent) => {
    if (ev) {
      div.style.left = `${ev.clientX + 12}px`
      div.style.top = `${ev.clientY + 12}px`
    } else {
      const bcr = el.getBoundingClientRect()
      div.style.left = `${bcr.right}px`
      div.style.top = `${bcr.bottom}px`
    }
  }

  div.show = event => {
    updatePos(event)
    div.style.display = 'block'
  }
  div.hide = () => {
    div.style.display = 'none'
  }
  div.setContent = v => {
    div.innerHTML = v
  }

  return div
}
