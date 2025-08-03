export type TargetTreeOptions = {
  /** 获取 newick 格式的树 */
  getNewick: () => Promise<string>
  /** 获取目标菌株到各个对比菌株的距离 */
  getDistData: () => Promise<{
    /** 目标菌株名称列表 */
    targets: string[]
    /** 每个叶节点到目标节点的距离 */
    dist: Record<string, number[]>
    /** 叶节点名称列表 */
    names: string[]
  }>
  /** （可选）获取叶节点信息 */
  getLeafInfos?: () => Promise<{ metakeys: string[]; metadata: Record<string, any>[] }>
}
