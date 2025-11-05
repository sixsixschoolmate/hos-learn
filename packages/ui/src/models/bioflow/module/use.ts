import { ref } from 'vue'
import { pick } from 'lodash'
import { useLazyHashTabRef } from '@bios/utils/vue'
import { diffObjects } from '@bios/utils/exjs'
import { NSwitch, type DataTableColumn } from 'naive-ui'

/** 只有打开标签页时才请求模块的镜像列表 */
export const useContainerLazyLoading = (page: 'detail' | 'edit', targetTab: string, load: () => Promise<BModuleContainer[]>) => {
  const containers = ref<BModuleContainer[]>()
  const { tabRef, loadedTabs } = useLazyHashTabRef('base', `module-${page}`, {
    onFirstLoad: async currentTab => {
      if (currentTab === targetTab && containers.value === undefined) {
        containers.value = await BIOS.await(load)
      }
    },
  })
  return { tabRef, loadedTabs, containers }
}

export const useLazyData = (
  page: 'detail' | 'edit',
  options: {
    getDockerImageList: () => Promise<BModuleContainer[]>
    getReportTemplateList: () => Promise<BReportTemplate[]>
  }
) => {
  const reportTemplateList = ref<BReportTemplate[]>()
  const dockerImageList = ref<BModuleContainer[]>()
  const { tabRef, loadedTabs } = useLazyHashTabRef('base', `module-${page}`, {
    onFirstLoad: async currentTab => {
      switch (currentTab) {
        case 'containers':
          if (dockerImageList.value === undefined) {
            dockerImageList.value = await BIOS.await(options.getDockerImageList)
          }
          break
        case 'reports':
          if (reportTemplateList.value === undefined) {
            reportTemplateList.value = await BIOS.await(options.getReportTemplateList)
          }
          break
      }
    },
  })
  return { tabRef, loadedTabs, dockerImageList, reportTemplateList }
}

/** 记录原始对象，当响应式对象发生变化时方便进行比对 */
export const useComparableRecords = <T>(initialRecord: T) => {
  const origin = cloneDeep(initialRecord)
  const record = ref(cloneDeep(initialRecord))
  /** 比较原始对象与差异数据的差异，对差异数据进行二次检验 */
  const diffWithDelta = (delta: any) => {
    const res = diffObjects(pick(origin, Object.keys(delta)), delta)
    return { delta: res, empty: isEmpty(res) }
  }
  return { origin, record, diffWithDelta }
}

/** 镜像表格的默认镜像列，支持详情页和编辑页两种视图 */
export const useDefaultContainerColumn = (options: {
  editable: boolean
  module?: BModule
  moduleRef?: Ref<BModule>
  containersRef: Ref<BModuleContainer[] | undefined>
  update?: (delta: any) => Promise<BModule>
}) => {
  const { editable, module, moduleRef, containersRef, update } = options
  const column: DataTableColumn<BModuleContainer> = {
    title: '默认',
    key: '$defaultVersion',
    align: 'center',
    width: 80,
    resizable: true,
    render: row => {
      const m = editable ? moduleRef!.value : module!
      const dv = m?.default_container?.id
      return h(NSwitch, {
        value: row.id === dv,
        disabled: editable ? !row.is_ready : true,
        onUpdateValue: async (v: boolean) => {
          if (containersRef.value && v) {
            const target = containersRef.value.find(d => d.id === row.id)!
            const delta = { default_container: { id: target.id } } as any
            const res = await BIOS.await(() => update!(delta))
            if (editable) {
              moduleRef!.value = res
              moduleRef!.value.default_container = target
            }
          }
        },
      })
    },
  }
  return { column }
}
