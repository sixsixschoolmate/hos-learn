declare global {
  interface BChartFileKey {
    id: number
    index: number
    uuid: string
    filekey: string
    multiple: boolean
  }

  interface BChart extends BaseDataModel {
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
