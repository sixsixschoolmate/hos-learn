declare global {
  interface BChartFileKey {
    id: number
    index: number
    uuid: string
    filekey: string
    multiple: boolean
    required: boolean
    accept?: string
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
    category: 'default' | 'vue'
  }
}

export type { BChart }
