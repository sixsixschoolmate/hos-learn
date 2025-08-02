<script setup lang="ts">
// @ts-ignore
import { saveAs } from 'file-saver'
import { nextTick, ref } from 'vue'
import TargetTree from './target-tree.vue'

interface Props {
  chartAlign?: 'left' | 'right' | 'center'
  toolboxPosition?: 'inner' | 'outer'
  toolboxOuterOffset?: number
  getNewick: () => Promise<string>
  getDistdata: () => Promise<{
    /** 目标菌株名称列表 */
    targets: string[]
    /** 每个叶节点到目标节点的距离 */
    dist: Record<string, number[]>
    /** 叶节点名称列表 */
    names: string[]
  }>
  getLeafInfos?: () => Promise<{ metakeys: string[]; metadata: any[] }>
}

export type TargetTreeWrapProps = Props

withDefaults(defineProps<Props>(), {
  chartAlign: 'left',
  toolboxPosition: 'outer',
  toolboxOuterOffset: 50,
})

const emit = defineEmits(['setup', 'error'])

const treeRef = ref<typeof TargetTree>()

const failed = ref(false)
const target = ref<string>('')

const downloadPNG = () => {
  const filename = 'phyloTree.png'
  const img = new Image()
  img.src = treeRef.value?.exportPNG()
  img.onload = function () {
    let width = img.width
    let height = img.height
    let canvas = document.createElement('canvas')
    let ctx = canvas.getContext('2d')!
    canvas.width = width
    canvas.height = height
    // 将源图片复制到画布上
    ctx.drawImage(img, 0, 0, width, height)
    // 获取画布的像素信息
    let imageData = ctx.getImageData(0, 0, width, height)
    let data = imageData.data
    // 对像素集合中的单个像素进行循环，每个像素是由4个通道组成，所以要注意
    let i = 0
    while (i < data.length) {
      data[i++] // r
      data[i++] // g
      data[i++] // b
      let a = data[i++]
      if (a === 0) {
        data[i - 4] = 255
        data[i - 3] = 255
        data[i - 2] = 255
        data[i - 1] = 255
      }
    }
    ctx.putImageData(imageData, 0, 0)
    let imgType = 'png'
    let imgData = canvas.toDataURL(imgType)
    const binaryData = atob(imgData.split(',')[1])
    const uint8Array = new Uint8Array(binaryData.length)
    for (let i = 0; i < binaryData.length; i++) {
      uint8Array[i] = binaryData.charCodeAt(i)
    }

    saveAs(new Blob([uint8Array], { type: 'image/png' }), filename)
    treeRef.value!.redraw()
  }
}

const onSetup = () => {
  failed.value = false
  emit('setup')
}
const onFailed = () => {
  failed.value = true
  emit('error')
}

nextTick(() => {
  let canvas = document.querySelector('canvas')
  if (canvas) {
    let ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#f00'
  }
})

const height = ref(800)
const setSize = async (w?: number, h?: number) => {
  if (h) height.value = h
  treeRef.value!.setSize(w, h)
}

const key = ref('true')
const render = () => {
  key.value = key.value === 'true' ? 'false' : 'true'
}

defineExpose({
  setSize,
  render,
})
</script>

<template>
  <div class="relative mt-4">
    <div class="toolbox" :style="{ top: toolboxPosition === 'inner' ? 0 : `-${toolboxOuterOffset}px` }">
      <slot name="toolbox"></slot>
      <n-button type="success" :disabled="failed" @click="downloadPNG">
        <template #icon><i-ic-outline-download /></template>
        PNG
      </n-button>
    </div>
    <TargetTree ref="treeRef" :key="key" v-model:target="target" :toolbox-position="toolboxPosition"
      :toolbox-outer-offset="toolboxOuterOffset" :newick="getNewick" :distdata="getDistdata" :leaf-infos="getLeafInfos"
      :style="{ height: `${height}px`, display: 'flex', justifyContent: chartAlign }" @ready="onSetup"
      @error="onFailed" />
  </div>
</template>

<style scoped>
.toolbox {
  display: flex;
  position: absolute;
  right: 90px;
  gap: 8px;
  z-index: 1000;
}

.info {
  margin-right: 0.5rem;
  font-size: 16px;
  line-height: 34px;
}
</style>
