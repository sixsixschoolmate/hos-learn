export const $ = ((cell: X6Node | X6Edge): X6NodeData | X6EdgeData => cell.data) as {
  (cell: X6Node): X6NodeData
  (cell: X6Edge): X6EdgeData
}

export class GraphManager {
  graph: X6Graph
  constructor(graph: X6Graph) {
    this.graph = graph
  }

  // #region 基础操作

  getNodeById(nodeId: string) {
    return this.graph.getCellById(nodeId) as X6Node | null
  }
  getTargetNode(edge: X6Edge) {
    return this.getNodeById($(edge).targetNodeId)
  }
  getEdges(filter: (data: X6EdgeData) => boolean): X6Edge[] {
    return this.graph.getEdges().filter(edge => filter($(edge)))
  }
  getEdgesConnectedToNode(node: X6Node): X6Edge[] {
    return this.getEdges(({ sourceNodeId, targetNodeId }) => sourceNodeId === node.id || targetNodeId === node.id)
  }
  getEdgesStartedFromNode(node: X6Node): X6Edge[] {
    return this.getEdges(({ sourceNodeId }) => sourceNodeId === node.id)
  }
  getEdgesEndedAtNode(node: X6Node): X6Edge[] {
    return this.getEdges(({ targetNodeId }) => targetNodeId === node.id)
  }
  removeNode(node: X6Node | string) {
    const nodeId = typeof node === 'string' ? node : node.id
    this.graph.removeNode(nodeId)
  }
  removeNodes(nodes: (X6Node | string)[]) {
    nodes.forEach(node => this.removeNode(node))
  }
  removeEdge(edge: X6Edge | string) {
    const edgeId = typeof edge === 'string' ? edge : edge.id
    this.graph.removeEdge(edgeId)
  }
  removeEdges(edges: (X6Edge | string)[]) {
    edges.forEach(edge => this.removeEdge(edge))
  }

  // #endregion

  removeTargetNode(node: X6Node) {
    const edges = this.getEdgesConnectedToNode(node)
    this.removeEdges(edges)
    this.removeNode(node)
  }

  /** 删除以目标节点为根的完全子树 */
  removeNodeInnerTree(root: X6Node) {
    // 标记节点是否为 root 完全子树的内部节点
    const innerInfo: { [nodeId: string]: boolean } = {}
    // 所有可删除的节点
    const removableNodeInfo: { [nodeId: string]: { node: X6Node; data: X6NodeData } } = {}
    // 根节点肯定是子树内部节点
    innerInfo[root.id] = true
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
        const invalidChildKeys: string[] = []
        $(target).children!.forEach(childId => {
          const childNode = this.getNodeById(childId)
          if (childNode) {
            // 从非target出发到本子节点的边，即依赖
            const others = this.getEdges(({ targetNodeId, sourceNodeId }) => targetNodeId === childId && sourceNodeId !== target.id)
            // 目标节点独占的子节点可以直接删除; 非独占的子节点，其剩余上游节点全部被标记成子树内部节点的，也可以直接删除
            if (others.length === 0 || !others.find(edge => !innerInfo[$(edge).sourceNodeId])) {
              innerInfo[childId] = true
              removableChildNodes.push(childNode)
            }
          } else {
            invalidChildKeys.push(childId)
          }
        })
        $(target).children = $(target).children?.filter(k => !invalidChildKeys.includes(k))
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
          if (innerInfo[sourceNode.id]) return
          const source = sourceNode.data as X6NodeData
          if (source.children?.includes(target.id)) {
            source.children = source.children?.filter(id => id !== target.id)
          }
        }
      })
    })
    this.removeEdges(removedEdges)
    removedNodes.forEach(node => this.removeNode(node))
  }

  /** 删除目标节点的所有下游节点 */
  removeNodeOuterTree(root: X6Node) {
    const remove = (target: X6Node) => {
      this.getEdgesStartedFromNode(target).forEach(edge => {
        const childNode = this.getTargetNode(edge)
        if (childNode) remove(childNode)
      })
      this.removeNode(target)
    }
    remove(root)
  }

  /** 删除目标节点所有同类型的下游节点 */
  removeNodeSoftOuterTree(root: X6Node) {
    // 1. init
    const removedEdges = new Set<string>()
    const removedNodes = new Set<string>()
    // 2. search
    const search = (target: X6Node) => {
      const tstep = $(target).step
      this.getEdgesStartedFromNode(target).forEach(edge => {
        const cnode = this.getTargetNode(edge)
        if (cnode === null) return
        const cstep = $(cnode).step
        if (cstep.is_merge === tstep.is_merge) search(cnode)
      })
      removedNodes.add(target.id)
      this.getEdgesConnectedToNode(target).forEach(edge => removedEdges.add(edge.id))
    }
    search(root)
    // 3. remove
    this.removeEdges(Array.from(removedEdges))
    this.removeNodes(Array.from(removedNodes))
  }
}
