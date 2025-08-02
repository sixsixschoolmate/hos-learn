declare global {
  interface BChartFileKey {
    id: number
    index: number
    uuid: string
    filekey: string
    multiple: boolean
  }

  interface BChart extends BaseDataModel {
    poster: string
    script: string
    template: string
    editor: string
    demodata: BDemoDataItem[]
    document: string
    preloads: BChartPreload[]
    components: BChartComponent[]
    filekeys: BChartFileKey[]
  }
}

export type { BChart }
