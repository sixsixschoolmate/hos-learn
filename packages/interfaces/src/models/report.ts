declare global {
  interface BReportTemplate extends BDataModel {
    poster: string
    auto_on_task_success: boolean
    content: string
    stylesheets: string
    renderer: string
    demodata: string
    module_id: number | null
    module: BModule | null
    pipeline_id: number | null
    pipeline: BPipelineDownload | null
    readonly reports: BTaskReport[]
  }

  interface BTaskReport extends BDataModel {
    template_id: number
    template: BReportTemplate
    task_id: number
    task: BTask
    data: string
    html: string
    status: string
    generated_at: number
  }
}

export type { BReportTemplate, BTaskReport }
