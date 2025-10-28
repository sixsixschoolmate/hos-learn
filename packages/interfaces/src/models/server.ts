declare global {
  type BServerStatus = 'UNKNOWN' | 'OFFLINE' | 'STARTING' | 'RUNNING' | 'STOPPING' | 'STOPPED' | 'ERROR' | 'MAINTENANCE'
  interface BServer extends BDataModel {
    /** 该服务器使用的镜像注册中心地址（`""`表示使用本地镜像） */
    registry_url: string
    /** TODO pipeline/task 级别的资源控制器参数，module/pipeline 实际运行时的资源不能超过此限制 */
    resources: BPipelineResources
    /** 服务名称: 以该名称查询服务注册中心以获取服务器地址 */
    service_name: string
    /** 服务地址: 服务地址可通过服务名称从服务注册中心获取 */
    readonly service_address: string
    /** 服务器状态: 1 未知; 2 正常; 3 连不上; 4 维护中 */
    status: BServerStatus
    /** 该服务器上定义的数据卷列表 (Relation) */
    readonly volumes: BVolume[]
  }
}

export type { BServer }
