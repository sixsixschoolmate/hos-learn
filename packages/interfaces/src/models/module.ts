declare global {
  interface BModuleOutput {
    id: number
    uuid: string
    name: string
    value: string
    is_dir: boolean
    index: number
    description: string
  }

  interface BModuleParam {
    id: number
    uuid: string
    index: number
    name: string
    description: string
    flag: string | null
    long_flag: string | null
    required: boolean
    default: any
    type: 'str' | 'bol' | 'int' | 'float' | string
    props: any
    is_input: boolean
    is_output: boolean
    is_multi_threads: boolean
    choices: string[] | null
    is_notfile: boolean
  }

  interface BModuleChartBinding {
    id?: number
    chart: { id: number; name: string; uuid: string }
    chart_filekey: { id: number; filekey: string; multiple: boolean; uuid: string }
    chart_input_adapters: { id: number; uuid: string; name: string }[]
    module_output: BModuleOutput
  }

  interface BModuleContainer extends BDataModel {
    document: string
    repository: string
    tag: string
    source: string
    size_h: string
    size: number
    diguest: string
    is_ready: boolean
    image_id: string
    process_info: unknown
    module: BModule
    shortname: string
    fullname: Readonly<string>
  }

  interface BModule extends BDataModel {
    bindings: BModuleChartBinding[]
    containers: BModuleContainer[]
    default_container: BModuleContainer | null
    demodata: BDemoDataItem[]
    document: string
    executor: string
    fakestep: string | null
    outputs: BModuleOutput[]
    params: BModuleParam[]
    /** 项目内模块所属项目 (BF) */
    project_uuid: string | null
    /** 项目内模块所属项目 (BA) */
    project: { id: number; uuid: string; name: string } | null
    readonly image_count: number
  }
}

export type { BModuleOutput, BModuleParam, BModuleChartBinding, BModuleContainer, BModule }
