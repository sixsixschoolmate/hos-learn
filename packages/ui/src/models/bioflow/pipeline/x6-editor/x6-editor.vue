<script setup lang="ts">
import { EventEmitter } from '@bios/utils/event'

import './setup'
import X6Board from './x6-board.vue'
import { useX6Cache } from './composables'
import createX6PipelineStore from './store/pipeline'
import createX6GraphStore from './store/x6graph'
import { setAdapterMark } from './utils/x6-edge'
import { $ } from './utils/graph-manager'
import { pruneStep } from './utils/step'
import { START_NODE_ID } from './utils/x6-node'

const props = defineProps<{
  pipeline: X6Pipeline
  modules?: BModule[]
  /** 每个 X6Editor 组件都需要分配一个唯一的 guid */
  guid: string
  controlOptions?: Partial<X6ControlOption>
}>()

const enableStencil = !props.controlOptions?.disableStencil
provide('x6ControlOptions', props.controlOptions ?? {})

const eventEmitter = new EventEmitter()
const getEventEmitter = () => eventEmitter
provide('x6EventEmitter', eventEmitter)

const useX6GraphStore = createX6GraphStore(`${props.guid}-x6graph`)
provide('useX6GraphStore', useX6GraphStore)
const graphStore = useX6GraphStore()

const useX6PipelineStore = createX6PipelineStore(`${props.guid}-x6pipeline`)
provide('useX6PipelineStore', useX6PipelineStore)
const pipelineStore = useX6PipelineStore()

const showStencil = ref(false)
const init = shallowRef<() => void>() // 只有当此 RV 有值时才渲染 X6Board 组件
const { data, save, clear } = useX6Cache(props.guid, {
  getGraphInst: () => graphStore.graphInstRef,
  dumpSteps: () => pipelineStore.steps,
  onLoaded: ({ hasCached, loadGraph, loadSteps }) => {
    const pipeline: X6Pipeline = {
      steps: loadSteps(props.pipeline.steps),
      x6data: props.pipeline.x6data,
    }
    pipelineStore.init({ pipeline, modules: props.modules })
    const stencilData = enableStencil ? pipelineStore.getStencilData() : undefined
    graphStore.init({ getEventEmitter, stencilData })

    init.value = async () => {
      const graph = graphStore.graphInstRef
      if (hasCached()) loadGraph()
      else {
        // 这里调用了布局算法
        const graphData = await pipelineStore.getGraphData()
        graph.fromJSON(graphData)
        // #BOOKMARK pipeline.x6data: restore to x6 graph
        if (props.pipeline.x6data) {
          const {
            graph: {
              zoom,
              translate: { tx, ty },
            },
            startstep: {
              x6data: { position },
            },
          } = props.pipeline.x6data
          graph.zoomTo(zoom)
          graph.translate(tx, ty)
          const root = graph.getCellById(START_NODE_ID) as X6Node
          if (position) root.position(position.x, position.y)
        }
      }

      graphStore.nodeInstDict = Object.fromEntries(graph.getNodes().map(n => [n.id, n]))

      // 由于未知原因，初始化完成后 step 可能没有对应的 node, 此时移除 step
      // 但这不是一个正常现象，发现此问题时应该进行排查
      const cd = { from: pipelineStore.steps.length, to: 0 }
      const stepNodeMap = Object.fromEntries(graph.getNodes().map(n => [(n.data as X6NodeData).step!.uuid, n]))
      pipelineStore.steps = pipelineStore.steps.filter(step => stepNodeMap[step.uuid])
      cd.to = pipelineStore.steps.length
      if (cd.from !== cd.to) {
        console.info('初始化时移除了 ' + (cd.from - cd.to) + ' 个步骤')
      }

      graph.getNodes().forEach(node => {
        // 节点详情弹窗需要用到全局事件收发器, 这里直接绑定到节点的数据上
        node.data.$$getEventEmitter = getEventEmitter
      })

      // 存在有效的 adapter code 时，给边添加标记
      graph.getEdges().forEach(edge => {
        const code = (edge.data as X6EdgeData).dependency.adapter_code
        setAdapterMark(edge, !!code && code.length > 0)
      })
    }
  },
})
if (props.controlOptions?.disableLocalCache) data.value.enabled = false

const onEnableCache = () => BIOS.reload(1)
const onResetCache = () => {
  clear()
  BIOS.reload(1)
}

/** 将制图步骤转换成流程步骤 */
const toPipelineSteps = (prune: boolean) => {
  const graph = graphStore.graphInstRef
  const stepNodeDict = Object.fromEntries(graph.getNodes().map(node => [$(node).step.uuid, node as X6Node]))

  let steps: X6Step[] = cloneDeep(pipelineStore.steps)
  const startStepIndex = steps.findIndex(d => d._is_start)!
  const startStep = steps.splice(startStepIndex, 1)[0]

  // 移除开始节点，将连接到开始节点的依赖同步到开始步骤的feeds中
  steps.forEach(step => {
    const node = stepNodeDict[step.uuid]
    // 忽略掉无效的边
    step.feeds = step.dependencies
      .filter(dep => dep.prev._is_start && dep.outkey)
      .map(dep => ({
        source: dep.outkey.name,
        param: dep.inkey,
        required: dep.inkey.required,
      }))
    step.dependencies = step.dependencies.filter(dep => !dep.prev._is_start)
    // #BOOKMARK pipeline.step.x6data: dump from x6 graph
    step.x6data = {
      position: node.position(),
      inports: node.getPortsByGroup('input').map(d => d.id!),
      outports: node.getPortsByGroup('output').map(d => d.id!),
    }
    if (prune) pruneStep(step)
  })
  // #BOOKMARK pipeline.x6data: dump from x6 graph
  const pipelineX6Data: X6Pipeline['x6data'] = {
    graph: {
      zoom: graph.zoom(),
      translate: graph.translate(),
    },
    startstep: {
      x6data: {
        position: stepNodeDict[startStep.uuid].position(),
      },
      module: {
        outputs: startStep.module.outputs,
      },
    },
  }
  startStep.x6data = {
    position: stepNodeDict[startStep.uuid].position(),
    inports: [],
    outports: startStep.module.outputs.map(o => o.name),
  }

  return { pipelineSteps: steps, startStep, pipelineX6Data }
}

const getData = () => {
  const { pipelineSteps: steps, startStep } = toPipelineSteps(false)

  // #region 统计 feed 的分布情况
  const feedData: X6FeedInfoSet = {}
  steps.forEach(step => {
    step.feeds.forEach(feed => {
      if (!feedData[feed.source]) feedData[feed.source] = []
      feedData[feed.source].push({ step, param: feed.param })
    })
  })
  const mdict: X6FeedInfoSet = {}
  const rdict: X6FeedInfoSet = {}
  Object.entries(feedData).forEach(([feed, items]) => {
    items.forEach(({ step, param }) => {
      if (step.is_merge) {
        if (!mdict[feed]) mdict[feed] = []
        mdict[feed].push({ step, param })
      } else {
        if (!rdict[feed]) rdict[feed] = []
        rdict[feed].push({ step, param })
      }
    })
  })
  const feedInfoData: X6FeedInfoData = { merge: mdict, repeat: rdict }
  // #endregion

  return {
    /** 属于流程对象的标准步骤 */
    steps,
    /** 用于绘图的开始步骤 */
    startStep,
    /** 用于绘图的所有步骤（开始步骤+所有流程步骤） */
    graphSteps: pipelineStore.steps,
    /** feed 分布信息 */
    feedInfoData,
  }
}

const getDataAsync = async (timeout = 10000) => {
  const start = Date.now()
  while (true) {
    try {
      return getData()
    } catch (error) {
      if (Date.now() - start > timeout) {
        throw new Error('[X6Editor] Get data timeout')
      }
      await new Promise(resolve => setTimeout(resolve, 200))
    }
  }
}

const getValidatedData = async () => {
  save('validated')
  const { pipelineSteps, pipelineX6Data: graphPositionData } = toPipelineSteps(true)
  return { steps: pipelineSteps, x6data: graphPositionData }
}

defineExpose({
  /** 用于运行流程时获取相关信息 */
  getData,
  /** 用于运行流程时获取相关信息（循环检测） */
  getDataAsync,
  /** 用于编辑流程时获取流程的更新数据 */
  getValidatedData,
})
</script>

<template>
  <div v-if="!controlOptions?.disableOperationContainer" :id="`${guid}-OperationContainer`" class="fixed right-0 z-100"></div>
  <div class="w-full" style="height: calc(100vh - 130px)">
    <template v-if="init">
      <X6Board :guid="guid" :stencil="showStencil" :init="init" :persist="save" :disable-stencil="!enableStencil" />
    </template>
    <Teleport :to="`#${guid}-OperationContainer`" defer>
      <div class="fx-c sx-2 mr-2">
        <n-button v-if="enableStencil" @click="showStencil = !showStencil">{{ showStencil ? '隐藏' : '显示' }}节点库</n-button>
        <n-popover v-if="!controlOptions?.disableLocalCache" placement="bottom">
          <template #trigger>
            <n-button type="warning" class="mr-2">
              <i-octicon-cache-24 class="mr-1" />
              缓存选项
            </n-button>
          </template>
          <div class="p-2 fy-l sy-2">
            <n-checkbox size="large" v-model:checked="data.enabled" @update:checked="onEnableCache">
              <span>启用本地缓存</span>
            </n-checkbox>
            <template v-if="data.enabled">
              <n-button text size="large" @click="onResetCache">
                <i-ep-warn-triangle-filled class="mr-2" />
                <span>重置缓存, 恢复至默认状态</span>
              </n-button>
            </template>
          </div>
        </n-popover>
      </div>
    </Teleport>
  </div>
</template>
