export type SceneConf = {
  showDemoDataSelectionButton: boolean
  showDownloadButton: boolean
  uploadDemo: boolean
}

export const SCENE_CONFS = {
  DEFAULT: {
    showDemoDataSelectionButton: true,
    showDownloadButton: true,
    uploadDemo: false,
  } as SceneConf,
  EDIT_REPORT: {
    showDemoDataSelectionButton: false,
    showDownloadButton: false,
    uploadDemo: false,
  } as SceneConf,
  CHART_DETAIL: {
    showDemoDataSelectionButton: true,
    showDownloadButton: true,
    uploadDemo: true,
  } as SceneConf,
  CREATE_CHART: {
    showDemoDataSelectionButton: true,
    showDownloadButton: false,
    uploadDemo: false,
  } as SceneConf,
} as const

/** 可视化浏览器的使用场景 */
export type SceneKeyType = keyof typeof SCENE_CONFS
