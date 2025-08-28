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
  interface BVolume extends BaseDataModel {
    path: string
    ignore_patterns: string[]
    scene: number
    server: BServer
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
