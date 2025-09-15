declare global {
  interface BChartInputAdapter extends BDataModel {
    sourcecode: string
    sourcelang: 1 // python
    sourcekey: string
  }
}

export type { BChartInputAdapter }
