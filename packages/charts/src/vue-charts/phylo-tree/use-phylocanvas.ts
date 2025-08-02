import { Ref, computed, ref, watch } from 'vue'
import { assign, debounce, get, omit, values } from 'lodash'
import { loadPhylocanvasGL } from './load'

export const TreeTypes = {
  Circular: 'cr',
  Rectangular: 'rc',
  Diagonal: 'dg',
  Hierarchical: 'hr',
  Radial: 'rd',
}

export const Shapes = {
  Chevron: 'chevron',
  ChevronInverted: 'chevron-inverted',
  ChevronLeft: 'chevron-left',
  ChevronRight: 'chevron-right',
  Circle: 'circle',
  Cross: 'cross',
  Diamond: 'diamond',
  Dot: 'dot',
  DoubleChevron: 'double-chevron',
  DoubleChevronInverted: 'double-chevron-inverted',
  DoubleChevronLeft: 'double-chevron-left',
  DoubleChevronRight: 'double-chevron-right',
  Heptagon: 'heptagon',
  HeptagonInverted: 'heptagon-inverted',
  Heptagram: 'heptagram',
  HeptagramInverted: 'heptagram-inverted',
  Hexagon: 'hexagon',
  Hexagram: 'hexagram',
  Octagon: 'octagon',
  Octagram: 'octagram',
  Pentagon: 'pentagon',
  PentagonInverted: 'pentagon-inverted',
  Pentagram: 'pentagram',
  PentagramInverted: 'pentagram-inverted',
  Plus: 'plus',
  Square: 'square',
  Star: 'pentagram',
  StarInverted: 'pentagram-inverted',
  Tetragram: 'tetragram',
  Triangle: 'triangle',
  TriangleInverted: 'triangle-inverted',
  TriangleLeft: 'triangle-left',
  TriangleRight: 'triangle-right',
  Wye: 'wye',
  WyeInverted: 'wye-inverted',
}

export interface NodeStyles {
  [x: string]: any
  label?: string
  shape?: string
  fillColour?: string
  tooltip?: string
  meta?: Record<string, any>
  ttd?: { [target: string]: number }
  isLeaf?: boolean
  isTarget?: boolean
}

export interface PhyloProps {
  source?: string
  size?: { width: number; height: number }
  type?: string
  /** Show labels */
  showLabels?: boolean
  /** Show leaf labels */
  showLeafLabels?: boolean
  /** Align leaf labels */
  alignLabels?: boolean
  /** Node size */
  nodeSize?: number
  /** Node shape */
  nodeShape?: string
  /** Node colour: "red" | typeof Shapes | [ 0, 255, 0 ] | "hsla(152, 100%, 50%, 1)" */
  fillColour?: string
  /** 为单个叶节点设置样式 */
  styles?: { [leafName: string]: NodeStyles }
  /** 默认被选中的叶节点 */
  selectedIds?: string[]
  /** 允许平移，缩放，工具提示，突出显示和选择。(default: false) */
  interactive?: boolean
  /** 元数据块: 数据块名称列表 */
  blocks?: string[]
  /** 元数据块: 单个数据块长度（单位：像素） */
  blockLength?: number
  /** 元数据块: 数据块之间的间隙大小（单位：像素） */
  blockPadding?: number
  /** 元数据块: 单个叶节点的元数据 */
  metadata?: {
    [leafName: string]: {
      [blockName: string]: {
        label?: string
        colour?: string
      }
    }
  }
  rootId?: string

  /** Whether to render colour labels of leaf nodes. */
  styleLeafLabels?: boolean
  /** Whether to render colour node edges (the lines connecting nodes). */
  styleNodeEdges?: boolean
}

export interface TreeOptions extends PhyloProps {
  /** 是否展示缩放比例尺 (default: false) */
  showScalebar?: boolean
}

export interface TreeNode {
  id: string
  name: string
  branchLength: number
  distanceFromRoot: number
  angle: number
  angleDegrees: number
  bx: number
  by: number
  inverted: boolean
  isCollapsed: boolean
  isHidden: boolean
  isLeaf: boolean
  postIndex: number
  preIndex: number
  totalLeaves: number
  totalNodes: number
  totalSubtreeLength: number
  visibleLeaves: number
  x: number
  y: number
  parent: TreeNode
  children: TreeNode[]
  styles: NodeStyles
  // leaf
  shape: string
  fillColour: number[]
  strokeColour: number[]
}

export type PhyloInstance = {
  view: HTMLElement

  collapseNode: (nodeOrId: TreeNode | string) => void
  destroy: () => void
  /** 这个方法导出的是绘图对象而不是数据 */
  exportJSON: () => void
  exportNewick: () => void
  exportPNG: () => string
  /** canvas 下这个方法不可用 */
  exportSVG: () => void
  /** nodeId 是内部分配的，从 '0' 开始 */
  findNodeById: (nodeId: string) => TreeNode
  /** 重置交互 */
  fitInPanel: () => void
  setProps: (props: PhyloProps) => void
  /**
   * Sets the root node of the tree.
   * @param `subreeNodeOrId` - (`TreeNode` | `String`, required) A subtree node to set as new root.
   * Can be either a non-leaf Node object or the non-leaf node id.
   */
  setRoot: (subreeNodeOrId: TreeNode | string) => void

  // 其他文档里面没有但是源码提供了的方法
  /** 获取节点列表 */
  getGraphAfterLayout: () => {
    ids: { [nodeId: string]: TreeNode }
    postorderTraversal: TreeNode[]
    preorderTraversal: TreeNode[]
    source: string // raw newick
  }
}

const CUSTOM_KEYS = ['showScalebar']

export function usePhyloTree(getNewickAsync: () => Promise<string>, options: Ref<TreeOptions>) {
  const el = ref<HTMLElement>()
  const tree = ref<PhyloInstance>()
  const nodes = ref<{ [nodeId: string]: TreeNode }>()

  let phyloLoader: any = null
  const plugins = { scalebar: { enable: false, get: () => phyloLoader.plugins.scalebar } }

  const redraw = (opts?: Partial<TreeOptions>) => {
    if (tree.value) tree.value.destroy()
    if (opts) assign(options.value, opts)
    if (phyloLoader === null) throw new Error('phylo is null')
    plugins.scalebar.enable = options.value.showScalebar ?? false

    const phyloTree: PhyloInstance = new phyloLoader.PhylocanvasGL(
      el.value,
      omit(options.value, CUSTOM_KEYS),
      values(plugins)
        .filter(d => d.enable)
        .map(d => d.get())
    )
    tree.value = phyloTree
    nodes.value = phyloTree.getGraphAfterLayout().ids
  }

  const path = get(window, 'bs_phylocanvas_url') ?? '/externs/phylocanvas.gl/bundle.min.js'
  Promise.all([loadPhylocanvasGL(path), getNewickAsync()]).then(([phylocanvas, newick]) => {
    phyloLoader = phylocanvas
    redraw({ source: newick })
  })

  const debouncedDraw = debounce(() => redraw(), 500)
  const reactiveOptions = computed(() => omit(options.value, CUSTOM_KEYS))
  watch(reactiveOptions, debouncedDraw, { deep: true })

  return { el, tree, nodes, redraw }
}

export function useTargetPhyloTree(getNewickAsync: () => Promise<string>, options: Ref<TreeOptions>) {
  const ready = ref(false)
  const { el, tree, nodes, redraw } = usePhyloTree(getNewickAsync, options)
  const cancel = watch(tree, t => {
    if (t?.view) {
      ready.value = true
      cancel()
    }
  })

  const getRoot = (target: TreeNode, topn: number) => {
    let rootNode = target.parent
    while (true) {
      if (!rootNode.parent) break
      if (rootNode.totalLeaves >= topn + 1 && rootNode.totalSubtreeLength > 0) break
      rootNode = rootNode.parent
    }
    return rootNode
  }

  return { el, tree, ready, nodes, redraw, getRoot }
}

/** 遍历出某个节点的所有叶节点 */
export function getAllLeaves(node: TreeNode) {
  const leaves: TreeNode[] = []
  const iterate = (nodes: TreeNode[]) => {
    const subnodes: TreeNode[] = []
    nodes.forEach(n => {
      if (n) {
        if (n.isLeaf || n.styles?.isLeaf) leaves.push(n)
        else n.children.forEach(c => subnodes.push(c))
      }
    })
    if (subnodes.length === 0) return
    iterate(subnodes)
  }
  iterate([node])
  return leaves
}
