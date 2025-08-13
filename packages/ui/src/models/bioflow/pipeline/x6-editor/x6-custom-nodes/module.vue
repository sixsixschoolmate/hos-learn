<script setup lang="ts">
import { eventEmitter } from '@bios/utils/event'
import css from '@bios/utils/css'
import { useResize } from './module'

// const store = inject('x6GraphStore') as X6GraphStore
const node = (inject('getNode') as () => X6Node)()
const data = node.data as X6NodeData

const { resizeNode } = useResize(node)
onMounted(resizeNode)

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
    marginTop: `-${CV.TITLE_HEIGHT + 2 * CV.TITLE_PADDING + 1}px`,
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
  <div :style="styles.root">
    <div :style="styles.titleContainer">
      <div class="w-full h-full fx-b">
        <span class="text-14px text-nowrap font-bold">
          {{ data.step?.name ?? data.name }}
        </span>
        <n-button text @click="onOpenDetailModal">
          <i-ci-settings width="20px" height="20px" />
        </n-button>
      </div>
    </div>
  </div>
</template>
