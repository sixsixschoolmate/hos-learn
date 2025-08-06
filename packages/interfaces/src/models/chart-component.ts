declare global {
  interface BChartComponent extends BaseDataModel {
    script: string
    editor: string
    template: string
    test_script: string
    test_template: string
    test_editor: string
    test_demodata: BDemoDataItem[]
    test_components: any[]
  }
}

export type { BChartComponent }
