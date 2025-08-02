<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NButton, NSelect, NForm, NFormItem } from 'naive-ui'
import { clone, capitalize, assign, values, keys, debounce, entries, round, has, get, isEmpty } from 'lodash'

import { BrInputNumberEx, BrTooltip } from '@bios/ui-br'
import { computedRef } from '@bios/utils/vue'
import { px } from '@bios/utils/css'

import { useTargetPhyloTree, TreeTypes, Shapes, getAllLeaves, type TreeOptions, type TreeNode } from './use-phylocanvas'
import { generateRandomColorsForNjTree } from './utils'

const asLabel = (v: string) => v.split('_').map(capitalize).join(' ')

interface Props {
  root?: TreeNode
  target?: string
  defaultTopn?: number
  toolboxPosition?: 'inner' | 'outer'
  toolboxOuterOffset?: number
  showEditor?: boolean
  newick: () => Promise<string>
  distdata: () => Promise<{
    /** 目标菌株名称列表 */
    targets: string[]
    /** 每个叶节点到目标节点的距离 */
    dist: Record<string, number[]>
    /** 叶节点名称列表 */
    names: string[]
  }>
  leafInfos?: () => Promise<{ metakeys: string[]; metadata: any[] }>
}
const props = withDefaults(defineProps<Props>(), {
  target: '',
  defaultTopn: 10,
  toolboxPosition: 'inner',
  showEditor: false,
  leafInfos: async () => ({ metakeys: [], metadata: [] }),
})
const emit = defineEmits(['change-root', 'update:target', 'ready', 'error'])

const options = ref<TreeOptions>({
  size: { width: 800, height: 800 },
  type: TreeTypes.Rectangular,
  showLabels: true,
  showLeafLabels: true,
  alignLabels: false,
  nodeSize: 6,
  nodeShape: Shapes.Circle,
  interactive: true,
  showScalebar: true,
  styleLeafLabels: true,
  styles: {},
})

const toolboxStyle = computed(() => ({
  top: props.toolboxPosition === 'inner' ? 0 : `-${px(props.toolboxOuterOffset)}`,
  right: 0,
}))

const target = computedRef(() => props.target)
const targetOptions = ref<LVRecord[]>([])
const topn = ref(props.defaultTopn)
const topnMax = ref(1000)
const colorLabelBy = ref<string>()
const colorLabelOptions = ref<LVRecord[]>([])
const colorLabelMaps = ref<any[]>([])

const strainNames = ref<string[]>([])
const getNewick = () =>
  Promise.all([props.newick(), props.distdata(), props.leafInfos()]).then(
    ([newick, { targets, dist, names }, { metakeys, metadata }]) => {
      if (isEmpty(targets) && isEmpty(dist)) {
        failed.value = true
        failedMessage.value = `建树结果无效, newick 原始内容: ${newick}`
        emit('error')
        return ''
      }
      strainNames.value = names
      colorLabelOptions.value = metakeys.map(v => ({ label: asLabel(v), value: v }))

      const styles: TreeOptions['styles'] = (options.value.styles = {})
      names.forEach(k => (styles[k] = { ttd: {} }))

      // 每个叶节点到目标节点的距离 (ttd)
      names.forEach((name, index) => {
        styles[name].isLeaf = true
        targets.forEach(k => (styles[name].ttd![k] = round(dist[k][index], 4)))
      })

      // 数据库菌株
      metadata.forEach(d => {
        const arr = metakeys.map(k => `${asLabel(k)}: ${d.extradata[k] ?? 'NA'}`)
        assign(styles[d.strain], { tooltip: arr.join('\n'), meta: d.extradata })
      })

      // 目标菌株（不在数据库里面）
      targetOptions.value = targets.map(k => ({ label: k, value: k }))
      targets.forEach(k => assign(styles[k], { fillColour: 'red', tooltip: k, isTarget: true }))

      target.value = targets[0]
      options.value.selectedIds = [targets[0]]

      return newick
    },
    () => {
      failed.value = true
      emit('error')
      return ''
    }
  )

const { el, tree, ready, nodes, getRoot, redraw } = useTargetPhyloTree(getNewick, options)
const wrapper = ref<HTMLElement>()
const shown = ref(false) // 页面初始化时会渲染整棵树，之后再按照target和topn定根
const failed = ref(false) // 渲染失败
const failedMessage = ref('')
let totalNodes: Record<string, TreeNode>
const resetRoot = () => {
  const targetNode = totalNodes[target.value!]
  const rootNode = getRoot(targetNode, topn.value)
  options.value.rootId = rootNode.id
  //@ts-ignore
  BIOS.$message.success(`当前展示 ${rootNode.totalLeaves} 个菌株`)
}

const cancel = watch(ready, () => {
  totalNodes = clone(nodes.value!)
  const leaves = values(totalNodes).filter(d => d.isLeaf || d.styles?.isLeaf)
  topnMax.value = keys(leaves).length - 1
  if (topnMax.value < topn.value) topn.value = topnMax.value
  // resetRoot()
  const bcr = wrapper.value!.getBoundingClientRect()
  options.value.size!.width = bcr.width
  options.value.size!.height = bcr.height === 0 ? 800 : bcr.height
  setTimeout(() => {
    shown.value = true
    emit('ready')
  }, 1000)
  cancel()
})

const onTopnChange = debounce(() => {
  resetRoot()
  emit('change-root')
}, 400)
watch(topn, onTopnChange)

const onTargetChange = debounce(() => {
  options.value.selectedIds = [target.value!]
  resetRoot()
  emit('change-root')
  emit('update:target', target.value)
}, 400)
watch(target, onTargetChange)

//@ts-ignore
const refreshLabelColor = () => BIOS.await(() => {
  return new Promise(resolve => {
    if (colorLabelBy.value) {
      // 按照目标属性的值列表对数据库菌株分组
      const qd: SRecord<string[]> = {}
      values(totalNodes).forEach(d => {
        if (d.styles?.meta) {
          const k = d.styles.meta[colorLabelBy.value!]
          if (!has(qd, k)) qd[k] = []
          qd[k].push(d.id)
        }
      })
      // 修改标签颜色
      const maps: any[] = []
      const colors = generateRandomColorsForNjTree(keys(qd).length)
      keys(qd).forEach((val, index) => {
        maps.push([val, colors[index]])
        qd[val].forEach(strain => {
          const fillColour = val === null ? undefined : colors[index]
          options.value.styles![strain]['fillColour'] = fillColour
        })
      })
      colorLabelMaps.value = maps
    } else {
      // 清空选项时重置所有数据库菌株的颜色
      values(totalNodes).forEach(d => {
        if (d.styles?.meta) {
          options.value.styles![d.id]['fillColour'] = undefined
        }
      })
    }
    setTimeout(() => resolve(undefined), 2000)
  })
})
watch(colorLabelBy, refreshLabelColor)

const typeOptions = entries(TreeTypes).map(([label, value]) => ({ label, value }))
// const nodeShapeOptions = entries(Shapes).map(([label, value]) => ({ label, value }))

const isEditorVisible = ref(props.showEditor)

const exportPNG = () => {
  if (!tree.value) return null
  return tree.value.exportPNG()
}

const getLeaves = () => {
  if (!nodes.value) return []
  const t = target.value!
  const leaves = values(totalNodes).filter(d => d.isLeaf || d.styles?.isLeaf)
  const dist = (x: TreeNode) => get(get(x.styles ?? {}, 'ttd') ?? {}, t) ?? Number.MAX_VALUE
  return leaves.sort((a, b) => dist(a) - dist(b))
}

const getViewLeaves = () => {
  if (!nodes.value) return []
  const t = target.value!
  const leaves = getAllLeaves(getRootNode())
  // const leaves = values(nodes.value).filter(d => d.isLeaf || d.styles?.isLeaf)
  const dist = (x: TreeNode) => get(get(x.styles ?? {}, 'ttd') ?? {}, t) ?? Number.MAX_VALUE
  return leaves.sort((a, b) => dist(a) - dist(b))
}

const getTargets = () => {
  if (!nodes.value) return []
  return targetOptions.value.map(d => nodes.value![d.value])
}

const getRootNode = () => nodes.value![options.value.rootId!]

const setSize = (w?: number, h?: number) => {
  options.value.size!.width = w ? w : 800
  options.value.size!.height = h ? h : 800
  redraw()
}

defineExpose({
  /** 导出为 base64 字符串 */
  exportPNG,
  /** 获取叶节点列表 */
  getLeaves,
  getViewLeaves,
  /** 获取目标节点 */
  getTargets,
  getRootNode,
  getStrainNames: () => strainNames.value,
  redraw,
  setSize,
})

const colorLabelMapsFiltered = computed(() => {
  const leaves = getAllLeaves(getRootNode())
  const qset = new Set(leaves.map(d => (d.styles.meta ? d.styles.meta[colorLabelBy.value!] : null)))
  const filtered = colorLabelMaps.value.filter(a => qset.has(a[0]))
  const sorted = filtered.sort((x, y) => x[0].localeCompare(y[0]))
  return sorted
})
</script>

<template>
  <div ref="wrapper" class="relative">
    <div v-show="failed" class="absolute mt-32px">{{ failedMessage }}</div>
    <div class="absolute z-999 flex flex-col items-end space-y-2" :style="toolboxStyle">
      <n-button type="primary" :disabled="failed" @click="isEditorVisible = !isEditorVisible">
        <i-ci-settings class="text-1rem mr-1" />
        设置
      </n-button>
      <n-card v-if="isEditorVisible && !failed" embedded class="w-400px">
        <n-form label-placement="left" label-align="left" :label-width="100" :show-feedback="false" class="space-y-2">
          <n-form-item label="目标菌株">
            <n-select v-model:value="target" :options="targetOptions" />
          </n-form-item>
          <n-form-item label="近缘菌株数≥">
            <BrInputNumberEx v-model:value="topn" :min="1" :max="topnMax" />
          </n-form-item>
          <n-form-item label="树型">
            <n-select v-model:value="options.type" :options="typeOptions" />
          </n-form-item>
          <n-form-item label="菌株名称颜色">
            <div class="w-full fy-l sy-2">
              <div class="w-full fx-l">
                <n-select v-model:value="colorLabelBy" :options="colorLabelOptions" clearable placeholder="选择配色属性" />
                <BrTooltip content="刷新配色方案">
                  <n-button text class="w-32px" :disabled="!colorLabelBy" @click="refreshLabelColor">
                    <i-material-symbols-refresh />
                  </n-button>
                </BrTooltip>
              </div>
              <div v-if="colorLabelBy" class="w-full fy-l sy-1">
                <template v-for="a in colorLabelMapsFiltered" :key="a[0]">
                  <div class="fx-l sx-2">
                    <div class="w-32px h-20px" :style="{ backgroundColor: a[1] }"></div>
                    <span>{{ a[0] }}</span>
                  </div>
                </template>
              </div>
            </div>
          </n-form-item>
          <!-- <n-form-item label="菌株名称对齐">
            <n-switch v-model:value="options.alignLabels" />
          </n-form-item> -->
          <!-- <n-form-item label="菌株名称前图标大小">
            <BrInputNumberEx v-model:value="options.nodeSize" :step="2" :min="2" :max="100" />
          </n-form-item> -->
          <!-- <n-form-item label="菌株名称前图标形状">
            <n-select v-model:value="options.nodeShape" :options="nodeShapeOptions" />
          </n-form-item> -->
          <!-- <n-form-item label="菌株名称及图标颜色">
            <n-color-picker v-model:value="options.fillColour" />
          </n-form-item> -->
          <!-- <n-form-item label="&nbsp;">
            <n-button type="primary" size="small" class="w-full" @click="exportPNG">导出为 PNG</n-button>
          </n-form-item> -->
        </n-form>
        <n-card header-style="padding:12px" content-style="padding:0 0 16px 16px" class="mt-4">
          <template #header>
            <div class="fx-l sx-4 text-16px font-bold">
              <i-tabler-bulb />
              操作提示
            </div>
          </template>
          <div class="text-14px sy-2">
            <div>- 目标菌株以红颜色标出。</div>
            <div>- 滚动滚轮将以光标所在位置为中心放大/缩小图像。</div>
            <div>- 左键按住不放可拖动图像。</div>
            <div>- 鼠标移入叶节点查看菌株详细信息。</div>
            <!-- <div>- 按住 Ctrl 键可多选菌株。</div> -->
            <div style="color: rgb(239, 68, 68)">- 显示或功能异常时请刷新页面。</div>
          </div>
        </n-card>
      </n-card>
    </div>
    <div v-show="shown" ref="el"></div>
  </div>
</template>
