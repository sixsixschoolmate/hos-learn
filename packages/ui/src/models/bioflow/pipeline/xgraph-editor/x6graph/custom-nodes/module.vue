<script setup lang="ts">
import { eventEmitter } from '@bios/utils/event'
import css from '@bios/utils/css'
import { useResize } from './module'

// const store = inject('x6GraphStore') as X6GraphStore
const node = (inject('getNode') as () => XNode)()
const data = node.data as XNodeData

const { resizeNode } = useResize(node)
onMounted(() => !data.isStencil && resizeNode())

const onOpenDetailModal = () => eventEmitter.emit('node:open-step-detail-modal', { node })

const CV = {
  TITLE_PADDING: 5,
  TITLE_HEIGHT: 24,
  BORDER_COLOR: data.disabled ? 'red' : '#85a5ff',
  BACKGROUND_COLOR: data.step?.is_merge ? '#7ccbff' : '#fff'
}
const styles: StyleDataSet = {
  root: {
    height: "100%",
    backgroundColor: CV.BACKGROUND_COLOR,
    borderWidth: css.px(1),
    borderStyle: 'solid',
    borderColor: CV.BORDER_COLOR,
    borderRadius: '0 0 5px 5px',

  },
  titleContainer: {
    height: css.px(CV.TITLE_HEIGHT),
    padding: css.px(CV.TITLE_PADDING),
    marginTop: `-${CV.TITLE_HEIGHT + 2 * CV.TITLE_PADDING + 2}px`,
    backgroundColor: CV.BACKGROUND_COLOR,
    borderWidth: css.px(1),
    borderStyle: 'solid',
    borderColor: CV.BORDER_COLOR,
    borderBottom: 'none',
    borderRadius: '5px 5px 0 0',
  },
} 
</script>

<template>
  <template v-if="data.isStencil">
    <div class="module-node" style="border: 1px solid #85a5ff; overflow: hidden;">
      <div ref="root">
        <div class="fx-b gap-1">
          <div style="word-wrap: break-word" class="flex-grow fx-l gap-1">
            <div class="flex-grow">{{ data.name }}</div>
          </div>
        </div>
      </div>
    </div>
  </template>
  <template v-else>
    <div ref="root" :style="styles.root">
      <!-- 标题栏 -->
      <div :style="styles.titleContainer">
        <div class="w-full h-full fx-b">
          <span class="text-18px text-nowrap font-bold">
            {{ data.step?.name ?? data.name }}
          </span>
          <n-button text @click="onOpenDetailModal">
            <i-ci-settings width="20px" height="20px" />
          </n-button>
        </div>
      </div>
    </div>
  </template>
</template>
