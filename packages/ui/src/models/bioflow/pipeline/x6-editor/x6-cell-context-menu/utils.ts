import IDelete from '~icons/fluent/delete-20-regular'
import IDeleteTree from '~icons/fluent/delete-20-filled'
import ILink from '~icons/iconamoon/link-thin'
import { useInstRef } from '@bios/utils/vue'
import type { ContextMenuEvent } from '../utils/event'

export { IDelete, IDeleteTree, ILink }

export type MenuItem = {
  label: string
  icon?: any
  hidden?: boolean
  hideForStartNode?: boolean
  handler: () => void
}

export const useMenuList = (items: MenuItem[]) => {
  const rootInst = useInstRef('rootInst', HTMLDivElement)
  const hideRootInst = () => {
    rootInst.value!.style.display = 'none'
  }
  const showRootInst = (event: ContextMenuEvent) => {
    rootInst.value.style.display = 'block'
    rootInst.value.style.left = `${event.clientX + 10}px`
    rootInst.value.style.top = `${event.clientY + 10}px`
  }

  const getMenuList = (f?: (d: MenuItem) => boolean) => {
    const arr = items
      .filter(d => !d.hidden)
      .map(d => ({
        ...d,
        handler: () => {
          d.handler()
          hideRootInst()
        },
      }))
    return f ? arr.filter(f) : arr
  }
  const menuList = shallowRef(getMenuList())
  const setMenuList = (f?: (d: MenuItem) => boolean) => {
    menuList.value = getMenuList(f)
  }
  return { rootInst, menuList, setMenuList, hideRootInst, showRootInst }
}

export const deleteSubTree = (graph: X6Graph, node: X6Node) => {
  ;(node.data as X6NodeData).children!.forEach(childId => {
    const child = graph.getCellById(childId) as X6Node
    child && deleteSubTree(graph, child)
  })
  graph.removeNode(node)
}
