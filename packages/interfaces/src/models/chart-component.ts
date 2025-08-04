declare global {
  interface BChartComponent extends BaseDataModel {
    script: string
    editor: string
    template: string
  }
}

export type { BChartComponent }
