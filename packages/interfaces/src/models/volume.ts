interface NodeBase {
  name: string
  mod: string
  ctime: number
  mtime: number
  // client
  $volume?: BVolume
  path?: string
}

declare global {
  interface BVolume extends BDataModel {
    path: string
    ignore_patterns: string[]
    /** 场景类型: 全局 (1), 总任务 (2), 项目文件夹 (3) */
    scene: number
    server: BServer
    /** 项目数据卷所属项目 (BF) */
    project_uuid: string | null
    /** 项目数据卷所属项目 (BA) */
    project: BProject | null
  }

  interface BVolumeFileNode extends NodeBase {
    type: 'file'
    size: string
    size_bytes: number
  }

  interface BVolumeDirNode extends NodeBase {
    type: 'dir'
    children: (BVolumeFileNode | BVolumeDirNode)[]
  }

  type BVolumeTreeNode = BVolumeFileNode | BVolumeDirNode
}

export type { BVolume }
