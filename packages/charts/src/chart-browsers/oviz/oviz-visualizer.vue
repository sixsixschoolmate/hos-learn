<script setup lang="ts">
import { debounce, isEmpty } from 'lodash'
import { ref, watch, onMounted, nextTick, computed, onBeforeUnmount } from 'vue'

import { px } from '@bios/utils/css'
// import OvizEditor from './editor.vue'
// import { OvizEditorType } from './editor'
import { useResize } from './use-resize'
// import TextEditor from './comps/TextEditor.vue'
import { ScriptAST } from '@bios/utils/ast'
import type { ChartBrowserOptions } from '../types'

const themeStore = BIOS.useThemeStore()

export interface Props {
  ovid: string
  data: {
    template: string
    script: string
    editor?: string
  }
  options: ChartBrowserOptions
  showSettingButton?: boolean
}
const props = defineProps<Props>()
const options = computed(() => Object.assign({
  showSettingButton: true
} as ChartBrowserOptions, props.options))
const emit = defineEmits(['setup', 'error'])
// const sceneDict: SRecord<SBRecord> = {
//   default: { setting: true },
//   edit_report: { setting: false },
//   report: { setting: true },
// }

const { boxRef, boxStyle, boxSize, resize, setSize } = useResize()

const isSetup = ref(false)
const failed = ref(false)

const visible = ref(false)
// const editorConf = ref<OvizEditorType>()

const render = () => {
  let script = props.data.script;
  if (isEmpty(script)) script = `function visualize(callback){Oviz.visualize({el:'#${props.ovid}',data:{}})}`
  else {
    const m = /Oviz.visualize\s*\(\s*{/.exec(script)
    if (!m) throw new Error('没有找到 Oviz.visualize 函数')
    const t = script.slice(m.index)
    const s = m[0]
    // visualize 有两种调用方式
    if (!/root\s*:\s*new/.test(t) && !/template\s*:/.test(t)) {
      script = script.replace(s, `${s}\ntemplate,`)
    }
    const ast = new ScriptAST(script)
    script = ast.replaceComp()
    if (!/el\s*:\s*['"]#canvas["']/g.test(t)) {
      script = script.replace(s, s + `\nel: '#${props.ovid}',`)
    }
  }

  let template = props.data.template.replace('${', '\\${').replace('`', '\\`')
  template = `const template = \`${template}\``
  const content = `${template}\n${props.data.editor ?? ""}\n${script}\nreturn visualize`
  const visualize = new Function(content)()
  visualize(
    async (...args: any[]) => {
      isSetup.value = true
      // editorConf.value = args[0]
      await resize()
      failed.value = false
      emit('setup', args)
    },
    {
      theme: themeStore.theme,
    }
  )
}

// 防抖：只有改的够快，就不会连续触发渲染
const debouncedRender = debounce(render, 500)
watch([
  () => props.data.template,
  () => props.data.script,
  () => props.data.editor
], () => {
  if (props.options.jit ?? true) { debouncedRender() }
})

// 切换全局主题时自动重绘图形
// const themeStore = useThemeStore()
// watch(() => themeStore.theme, render)

// 页面初始化时绘制一次图形
onMounted(() => {
  // const ovizjs = document.createElement('script')
  // ovizjs.src = '/oviz.js/index.js'
  // document.head.appendChild(ovizjs)
  // const scrip2 = document.createElement('script')
  // scrip2.src = '/oviz-components.js/main.js'
  // document.head.appendChild(scrip2)
  nextTick(render)
  window.Oviz.event.on('data-loading-failed', () => {
    failed.value = true
    emit('error')
  })
})
onBeforeUnmount(() => {
  window.Oviz.event.remove('data-loading-failed')
})

// const update = async () => {
//   const { w, h } = boxSize.value
//   await resize()
//   if (props.options.keepSize) setSize(w, h)
// }

defineExpose({
  getSvgSize: () => boxSize.value,
  render,
  setSize,
})

const styles = computed(() => ({
  toolbox: {
    top: `-${px(props.options.toolboxOuterOffset)}`
  }
}))
</script>

<template>
  <div class="relative">
    <div :style="styles.toolbox" class="absolute top-0 right-0 flex flex-col items-end space-y-2 z-1">
      <div class="space-x-2">
        <slot name="top-right-toolbox"></slot>
        <!-- <n-button v-if="options.showSettingButton" type="primary" @click="visible = !visible" :disabled="isEmpty(editorConf) || failed"> -->
        <n-button v-if="options.showSettingButton" type="primary" @click="visible = !visible" :disabled="failed">
          <i-ci-settings class="text-1rem mr-1" />
          <span>设置</span>
        </n-button>
      </div>
      <!-- <OvizEditor :visible="visible && !failed" :config="editorConf" @update="update" /> -->
    </div>
    <div class="flex" :style="{ overflowX: 'auto', justifyContent: options.chartAlign }">
      <div ref="boxRef" :id="ovid" :style="boxStyle"></div>
    </div>
    <!-- <TextEditor /> -->
  </div>
</template>

<style scoped lang="scss">
::-webkit-scrollbar-thumb {
  background-color: #999;
  border-radius: 10px;
}

::-webkit-scrollbar-track {
  background-color: hsl(190, 19%, 94%);
}

::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
</style>
