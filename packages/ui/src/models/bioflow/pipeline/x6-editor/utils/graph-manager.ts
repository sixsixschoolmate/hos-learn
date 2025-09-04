export const $ = ((cell: X6Node | X6Edge): X6NodeData | X6EdgeData => cell.data) as {
  (cell: X6Node): X6NodeData
  (cell: X6Edge): X6EdgeData
}

export class GraphManager {
  graph: X6Graph
  constructor(graph: X6Graph) {
    this.graph = graph
  }

  getNodeById(nodeId: string) {
    return this.graph.getCellById(nodeId) as X6Node | null
  }

  /** 获取边两端的节点 */
  getEdgePairedNode(edge: X6Edge) {
    const sourceNode = this.getNodeById($(edge).sourceNodeId)
    const targetNode = this.getNodeById($(edge).targetNodeId)
    return { sourceNode, targetNode }
  }

  /** 仅删除目标节点 */
  removeNode(node: X6Node) {
    this.graph
      .getEdges()
      .filter(edge => $(edge).targetNodeId === node.id || $(edge).sourceNodeId === node.id)
      .forEach(edge => this.graph.removeEdge(edge))
    this.graph.removeNode(node)
  }

  /** 删除以目标节点为根的完全子树 */
  removeNodeInnerTree(root: X6Node) {
    // 标记节点是否为 root 完全子树的内部节点
    const interMark: { [nodeId: string]: boolean } = {}
    // 所有可删除的节点
    const removableNodeInfo: { [nodeId: string]: { node: X6Node; data: X6NodeData } } = {}
    // 根节点肯定是子树内部节点
    interMark[root.id] = true
    // 广度优先遍历
    const searchRemovableNodes = (targets: X6Node[]) => {
      // 1.将所有目标节点标记为可删除
      targets.forEach(target => {
        if (!removableNodeInfo[target.id]) {
          removableNodeInfo[target.id] = { node: target, data: target.data }
        }
      })
      // 2.筛选出可以删除的子节点 & 测试节点是否为子树内部节点
      const removableChildNodes: X6Node[] = []
      targets.forEach(target => {
        const invalidKeys: string[] = []
        $(target).children!.forEach(childId => {
          const childNode = this.getNodeById(childId)
          if (childNode) {
            // 从非target出发到本子节点的边，即依赖
            const others = this.graph.getEdges().filter(edge => $(edge).targetNodeId === childId && $(edge).sourceNodeId !== target.id)
            // 目标节点独占的子节点可以直接删除; 非独占的子节点，其剩余上游节点全部被标记成子树内部节点的，也可以直接删除
            if (others.length === 0 || !others.find(edge => !interMark[$(edge).sourceNodeId])) {
              interMark[childId] = true
              removableChildNodes.push(childNode)
            }
          } else {
            invalidKeys.push(childId)
          }
        })
        $(target).children = $(target).children?.filter(k => !invalidKeys.includes(k))
      })
      // 3.递归查找所有可删除的子节点列表
      if (removableChildNodes.length > 0) {
        searchRemovableNodes(removableChildNodes)
      }
    }
    searchRemovableNodes([root])
    // 执行删除
    const removedNodes: X6Node[] = []
    const removedEdges: X6Edge[] = []
    const edges = this.graph.getEdges().map(edge => ({ edge, data: $(edge) }))
    Object.values(removableNodeInfo).forEach(({ node: target }) => {
      removedNodes.push(target)
      edges.forEach(({ edge, data: ed }) => {
        // 记录所有进入目标节点和从目标节点出去的边
        if (ed.targetNodeId === target.id || ed.sourceNodeId === target.id) {
          if (!removedEdges.includes(edge)) removedEdges.push(edge)
        }
        // 修改待删除节点的上游节点的 data.children 数据
        if (ed.targetNodeId === target.id) {
          const sourceNode = this.getNodeById(ed.targetNodeId)!
          // 上游节点是子树内部节点时不需要，因为它也会被删除
          if (interMark[sourceNode.id]) return
          const source = sourceNode.data as X6NodeData
          if (source.children?.includes(target.id)) {
            source.children = source.children?.filter(id => id !== target.id)
          }
        }
      })
    })
    removedEdges.forEach(edge => this.graph.removeEdge(edge))
    removedNodes.forEach(node => this.graph.removeNode(node))
  }

  /** 删除目标节点的所有下游节点 */
  removeNodeOuterTree(root: X6Node) {
    const remove = (target: X6Node) => {
      this.graph
        .getEdges()
        .filter(edge => $(edge).sourceNodeId === target.id)
        .forEach(edge => {
          const { targetNode: child } = this.getEdgePairedNode(edge)
          if (child) remove(child)
        })
      this.graph.removeNode(target)
    }
    remove(root)
  }

  /** 删除目标节点的所有下游节点, 但是尝试保留列表参数 */
  removeNodeSoftOuterTree(root: X6Node) {}
}
