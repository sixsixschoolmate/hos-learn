import { has } from 'lodash'
import { computed, nextTick, ref } from 'vue'
import css from '@bios/utils/css'
// import { useThemeStore } from '@/store/theme'

/** 提取表单项数据的计算函数 */
export function getEditorComputers(editor: SARecord) {
  const computes: SRecord<() => any> = {}
  const parseItem = (item: SARecord) => {
    if (has(item, 'value')) {
      if (!has(item, 'ref')) {
        throw Error(`The item '${item.title}' must provide 'ref'`)
      }
      try {
        item.value.current()
      } catch (reason) {
        throw Error(`The item ${item.title}' must provide arrow function 'value.current'`)
      }
      computes[item.ref] = item.value.current
    }
  }
  editor.sections?.forEach((section: any) => {
    const views: SARecord[] = []
    if (section.layout === 'tabs') {
      section.tabs.forEach((d: any) => views.push(d.view))
    } else {
      views.push(section.view)
    }
    // TODO 目前只处理 list 视图
    views.filter(d => d.type === 'list').forEach(d => d.items.forEach((it: SARecord) => parseItem(it)))
  })
  return computes
}

export function useResize() {
  // const theme = useThemeStore()
  const boxRef = ref<HTMLElement>()
  const boxSize = ref({ w: 0, h: 0 })
  const boxStyle = computed(() => {
    const d: StyleData = {
      width: `${boxSize.value.w}px`,
      height: `${boxSize.value.h}px`,
    }
    // if (theme.keepLightCanvas) {
    //   // d.backgroundColor = theme.isLightTheme ? '#fff' : '#e1e1e1'
    //   d.backgroundColor = '#fff'
    // }
    return d
  })

  const resize = async () => {
    const MAX_HEIGHT = 700
    await nextTick()
    const svg = boxRef.value?.firstChild as SVGAElement
    if (svg) {
      const { x, y, width, height } = svg.getBBox()
      const w = width + x * 2
      const h = height + y * 2
      svg.setAttribute('width', css.px(w)!)
      svg.setAttribute('height', css.px(h)!)
      boxSize.value.w = w
      boxSize.value.h = h
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`)

      const parent = boxRef.value!.parentElement!

      if (h < MAX_HEIGHT) {
        parent.style.height = css.px(Math.ceil(h) + 20)!
      } else {
        parent.style.height = `${MAX_HEIGHT}px`
      }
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
