declare global {
  interface BVolume extends BaseDataModel {
    path: string
    ignore_patterns: string[]
    scene: number
    server: BServer
  }
}

export type { BVolume }
