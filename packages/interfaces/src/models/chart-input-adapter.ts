declare global {
  interface BChartInputAdapter extends BaseDataModel {
    sourcecode: string
    sourcelang: number
    sourcekey: string
  }
}

export type { BChartInputAdapter }
