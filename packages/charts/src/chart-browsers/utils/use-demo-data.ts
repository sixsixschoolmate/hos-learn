import JSZip from 'jszip'
import saveAs from 'file-saver'
import { computed, type Ref } from 'vue'
import { computedRef } from '@bios/utils/vue'

export const useDemoData = (chart: Ref<BChart>) => {
  const chartFileKeyQueryDict = computed(() => Object.fromEntries(chart.value.filekeys.map(d => [d.filekey, d])))

  const demoDataList = computedRef(() => chart.value.demodata, { deep: true })
  const demoDataOptions = computed(() => demoDataList.value.map((ds, idx) => ({ label: ds.name, value: idx })))
  const activedemoDataIndexDict = useLocalStorage<Record<string, number>>(`bios-chart-demodata-active-index`, {})
  const activedemoDataIndex = ref(activedemoDataIndexDict.value[chart.value.uuid] ?? 0)
  watch(activedemoDataIndex, v => (activedemoDataIndexDict.value[chart.value.uuid] = v))
  const activeDemoData = computed(() => demoDataList.value[activedemoDataIndex.value])
  watch(
    demoDataOptions,
    a => {
      if (activedemoDataIndex.value >= a.length) {
        activedemoDataIndex.value = 0
      }
    },
    { immediate: true }
  )
  const downloadActiveDemoData = async () => {
    if (isNil(chart.value) || isNil(activeDemoData.value)) return
    const { name, datasets } = activeDemoData.value
    const prefix = `${chart.value.name.replaceAll(/\s+/g, '_')}-${name.replaceAll(/\s+/g, '_')}`
    const zip = new JSZip()
    datasets.forEach(({ filekey, files }) => {
      if (files.length === 0) throw new Error(`${filekey} 对应的文件列表是空的`)
      const fileKeyInfo = chartFileKeyQueryDict.value[filekey]
      if (fileKeyInfo.multiple) {
        files.forEach((content, index) => {
          const filename = `${prefix}-${filekey}-${index}.txt`
          zip.file(filename, content)
        })
      } else {
        const filename = `${prefix}-${filekey}.txt`
        zip.file(filename, files[0])
      }
    })
    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `${prefix}.zip`)
  }

  return {
    // chartFileKeyQueryDict,
    demoDataOptions,
    activeDemoData,
    activedemoDataIndex,
    downloadActiveDemoData,
  }
}
