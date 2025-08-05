import { computed, nextTick, ref } from 'vue'
import { px } from '@bios/utils/css'

export function useResize() {
  // const themeStore = window.oviz.$useThemeStore()
  const boxRef = ref<HTMLElement>()
  const boxSize = ref({ w: 0, h: 0 })
  const boxStyle = computed(() => {
    const d: StyleData = {
      width: `${boxSize.value.w}px`,
      height: `${boxSize.value.h}px`,
    }
    // if (themeStore.keepLightCanvas) {
    //   // d.backgroundColor = theme.isLightTheme ? '#fff' : '#e1e1e1'
    //   d.backgroundColor = '#fff'
    // }
    return d
  })

  const resize = async () => {
    await nextTick()
    const svg = boxRef.value?.firstChild as SVGAElement
    if (svg) {
      const { x, y, width, height } = svg.getBBox()
      const w = width + x * 2
      const h = height + y * 2
      svg.setAttribute('width', px(w)!)
      svg.setAttribute('height', px(h)!)
      boxSize.value.w = w
      boxSize.value.h = h
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`)

      const parent = boxRef.value!.parentElement!
      parent.style.height = px(Math.ceil(h) + 20)!
      // const MAX_HEIGHT = 700
      // if (h < MAX_HEIGHT) {
      //   parent.style.height = px(Math.ceil(h) + 20)!
      // } else {
      //   parent.style.height = `${MAX_HEIGHT}px`
      // }
    }
  }

  const setSize = (w?: number, h?: number) => {
    const svg = boxRef.value?.firstChild as SVGAElement
    if (!svg) return
    if (w) {
      svg.setAttribute('width', `${w}px`)
      boxSize.value.w = w
    }
    if (h) {
      svg.setAttribute('height', `${h}px`)
      boxSize.value.h = h
      boxRef.value!.parentElement!.style.height = `${h + 10}px`
    }
  }

  return {
    /** 代理包裹 SVG 的 DIV 盒子 */
    boxRef,
    /** 包裹 SVG 的 DIV 盒子的大小 */
    boxSize,
    /** 包裹 SVG 的 DIV 盒子的样式 */
    boxStyle,
    /** 基于 SVG 的实际内容重置 SVG 画板及包裹它的 DIV 盒子的大小 */
    resize,
    setSize,
  }
}
