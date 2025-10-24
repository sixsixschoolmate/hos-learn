<script lang="ts">
/** 
 * 基于 template & script & editor 渲染可视化浏览组件（含图片导出和设置菜单）
 */
import { debounce, isEmpty } from 'lodash'
import css from '@bios/utils/css'
import { ScriptAST } from './utils/ast'
import { saveOvizSVG } from './utils/saver'
import { createFunctionObject } from './utils/prerender'
</script>

<script setup lang="ts">
import { ref, watch, onMounted, nextTick, computed, onBeforeUnmount } from 'vue'
import { OvizEditor, type OvizEditorType } from './editor'
import OvizTextEditor from './text-editor.vue'
import { useResize } from './utils/resize'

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
  options: ChartOptions
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'setup', _: any): void
  (e: 'error', _: any): void
}>()

const { boxRef, boxStyle, boxSize, resize, setSize } = useResize()

const isOvizSetup = ref(false)
const isOvizError = ref(false)
const isOvizEditorShown0 = ref(false)
const editorConf = ref<OvizEditorType>()
const isSettingButtonDisabled = computed(() => isEmpty(editorConf.value) || isOvizError.value)
const isOvizEditorShown = computed(() => isOvizEditorShown0.value && !isOvizError.value)
const onUpdateOvizEditorConf = async () => {
  const { w, h } = boxSize.value
  await resize()
  if (props.options.keepSize) setSize(w, h)
}

const _render = () => {
  console.info("Ovizer visualized at", new Date().toLocaleTimeString())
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

  let template = props.data.template.replaceAll('${', '\\${').replaceAll('`', '\\`')
  template = `const template = \`${template}\``
  const content = `${template}\n${props.data.editor ?? ""}\n${script}\nreturn visualize`
  const visualize = createFunctionObject(content, `oviz-visualize-${props.ovid}.js`)()
  // const visualize = new Function(content)()
  visualize(
    async (...args: AnyType[]) => {
      isOvizSetup.value = true
      editorConf.value = args[0]
      await resize()
      isOvizError.value = false
      emit('setup', args)
    },
    { theme: themeStore.theme }
  )
}
// FIXME 不知道为啥会执行两次，所以这里防抖一下
const render = debounce(_render, 100)

// 切换全局主题时自动重绘图形
const themeStore = BIOS.pinia.useThemeStore()
watch(() => themeStore.theme, render)

// 外部 preRender 会重新生成本组件！
onMounted(() => {
  nextTick(render)
  window.Oviz.event.on('data-loading-failed', () => {
    isOvizError.value = true
    emit('error', { type: 'data-loading-failed' })
  })
})

onBeforeUnmount(() => { window.Oviz.event.remove('data-loading-failed') })

const styles = computed<StyleDataSet>(() => ({
  toolbox: { top: `-${css.px(props.options.toolboxOuterOffset)}` },
  containerd: { justifyContent: props.options.chartAlign },
  boxref: boxStyle.value,
}))

// Exposed Public Methods
// getSvgSize: () => boxSize.value,
defineExpose({ render, setSize, getOvid: () => props.ovid })
</script>

<template>
  <div class="oviz">
    <!-- 设置按钮以及紧靠其左侧的操作按钮 -->
    <div class="oviz-toolbox" :style="styles.toolbox">
      <div class="sx-2 mb-2">
        <!-- 在右侧靠前添加操作按钮 -->
        <slot name="right-toolbox"></slot>
        <n-button type="success" :disabled="isOvizError" @click="saveOvizSVG(ovid)">
          <i-ic-outline-download class="text-1rem mr-1" />
          <span>SVG</span>
        </n-button>
        <n-button v-if="options.showSettingButton" type="primary" @click="isOvizEditorShown0 = !isOvizEditorShown0"
          :disabled="isSettingButtonDisabled">
          <i-ci-settings class="text-1rem mr-1" />
          <span>设置</span>
        </n-button>
      </div>
      <OvizEditor :shown="isOvizEditorShown" :config="editorConf" @update="onUpdateOvizEditorConf" />
    </div>
    <!-- 图形 -->
    <div class="oviz-container" :style="styles.containerd">
      <div ref="boxRef" :id="ovid" :style="styles.boxref"></div>
    </div>
    <OvizTextEditor />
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
