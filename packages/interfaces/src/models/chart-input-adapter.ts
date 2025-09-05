declare global {
  interface BChartInputAdapter extends BDataModel {
    sourcecode: string
    sourcelang: number
    sourcekey: string
  }
}

export type { BChartInputAdapter }
