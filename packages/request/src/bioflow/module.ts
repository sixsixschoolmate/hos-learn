import { getRestApiSet, type AxiosInstance } from '../utils'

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
    id: number
    chart: { id: number; name: string; uuid: string }
    chart_filekey: { id: number; filekey: string; multiple: string; uuid: string }
    chart_input_adapters: { id: number; uuid: string; name: string }
    module_output: BModuleOutput
  }

  interface BModuleContainer {
    id: number
    uuid: string
    name: string
  }

  interface BModule {
    id: number
    uuid: string
    name: string
    description: string
    created_at: number
    updated_at: number
    created_by: any
    updated_by: any
    tags: BDataTag[]
    permissions?: {
      [key: string]: boolean
      can_view: boolean
      can_edit: boolean
      can_delete: boolean
    }

    bindings: BModuleChartBinding[]
    containers: BModuleContainer[]
    default_container: BModuleContainer | null
    demodata: any[]
    document: string
    executor: string
    fakestep: string | null
    outputs: BModuleOutput[]
    params: BModuleParam[]
    poster: string | null
    project: { id: number; uuid: string; name: string } | null
  }
}

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BModule>(axios, 'modules')
  return {
    ...apiSet,
    run: async (pk: number, data: any) => {
      const urlpath = apiSet.getExtraUrl('running', pk)
      const resp = await axios.post(urlpath, data)
      return resp.data as BGraph
    },
  }
}
