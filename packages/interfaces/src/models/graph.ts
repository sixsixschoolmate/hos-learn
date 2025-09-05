declare global {
  interface BGraph extends BaseDataModel {
    id: number
    name: string
  }
}

export type { BGraph }
