<script lang="ts">
import { debounce, isEmpty } from 'lodash'
import { ref, watch, onMounted, nextTick, computed, onBeforeUnmount } from 'vue'
import { px } from '@bios/utils/css'
// import OvizEditor from './editor.vue'
// import { OvizEditorType } from './editor'
import { useResize } from './use-resize'
// import TextEditor from './comps/TextEditor.vue'
import { ScriptAST } from '@bios/utils/ast'
import type { ChartBrowserOptions } from '../types'
</script>

<script setup lang="ts">
export interface Props {
  /** Oviz Visualizer DOM 挂载点 */
  ovid: string
  /** 绘图代码 */
  data: {
    template: string
    script: string
    editor?: string
  }
  /** 图表浏览器统一选项 */
  options: ChartBrowserOptions
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'setup', _: any): void
  (e: 'error', _: any): void
}>()

// const sceneDict: SRecord<SBRecord> = {
//   default: { setting: true },
//   edit_report: { setting: false },
//   report: { setting: true },
// }

// const { boxRef, boxStyle, boxSize, resize, setSize } = useResize()
const { boxRef, boxStyle, resize, setSize } = useResize()

const isOvizSetup = ref(false)
const isOvizError = ref(false)
const isOvizEditorVisible = ref(false)
// const editorConf = ref<OvizEditorType>()

const render = () => {
  let script = props.data.script;
  if (isEmpty(script)) {
    script = `function visualize(callback){Oviz.visualize({el:'#${props.ovid}',data:{}})}`
  } else {
    const res = /Oviz.visualize\s*\(\s*{/.exec(script)
    if (!res) throw new Error('[0xde15] Oviz.visualize 函数调用未找到，无法渲染图表')
    const t = script.slice(res.index)
    const s = res[0]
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
    async (...args: AnyType[]) => {
      isOvizSetup.value = true
      // editorConf.value = args[0]
      await resize()
      isOvizError.value = false
      emit('setup', args)
    },
    { theme: themeStore.theme }
  )
}

// 防抖：只有改的够快，就不会连续触发渲染
const debRender = debounce(render, 500)
watch([
  () => props.data.template,
  () => props.data.script,
  () => props.data.editor
], () => {
  if (props.options.jit) { debRender() }
})

// 切换全局主题时自动重绘图形
const themeStore = window.oviz.$useThemeStore()
watch(() => themeStore.theme, render)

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
    isOvizError.value = true
    emit('error', { type: 'data-loading-failed' })
  })
})

onBeforeUnmount(() => { window.Oviz.event.remove('data-loading-failed') })

// const update = async () => {
//   const { w, h } = boxSize.value
//   await resize()
//   if (props.options.keepSize) setSize(w, h)
// }

const styles = computed<StyleDataSet>(() => ({
  toolbox: { top: `-${px(props.options.toolboxOuterOffset)}` },
  containerd: { justifyContent: props.options.chartAlign },
  boxref: boxStyle.value,
}))

// Exposed Public Methods
// getSvgSize: () => boxSize.value,
defineExpose({ render, setSize })
</script>

<template>
  <div class="oviz">
    <!-- 设置按钮以及紧靠其左侧的操作按钮 -->
    <div class="oviz-toolbox" :style="styles.toolbox">
      <div class="sx-2 mb-2">
        <slot name="top-right-toolbox"></slot>
        <!-- <n-button v-if="options.showSettingButton" type="primary" @click="visible = !visible" :disabled="isEmpty(editorConf) || failed"> -->
        <n-button v-if="options.showSettingButton" type="primary" @click="isOvizEditorVisible = !isOvizEditorVisible"
          :disabled="isOvizError">
          <i-ci-settings class="text-1rem mr-1" />
          <span>设置</span>
        </n-button>
      </div>
      <!-- <OvizEditor :visible="visible && !failed" :config="editorConf" @update="update" /> -->
    </div>
    <!-- 图形 -->
    <div class="oviz-container" :style="styles.containerd">
      <div ref="boxRef" :id="ovid" :style="styles.boxref"></div>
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

.oviz {
  .oviz-toolbox {
    position: absolute;
    top: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    z-index: 1;
  }

  .oviz-container {
    display: flex;
    overflow-x: auto;
  }
}
</style>
