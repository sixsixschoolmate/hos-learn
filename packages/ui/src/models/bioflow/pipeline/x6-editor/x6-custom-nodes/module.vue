<script setup lang="ts">
import css from '@bios/utils/css'
import { useResizeNode } from '../composables'

const NODE = (inject('getNode') as () => X6Node)()
const DATA = NODE.data as X6NodeData
const getX6EventEmitter = NODE.data.$$getEventEmitter
const eventEmitter = getX6EventEmitter()

const { resizeNode } = useResizeNode(NODE)
onMounted(resizeNode)

const onOpenDetailModal = () => eventEmitter.emit('node:open-detail-card', { node: NODE })

const CV = {
  TITLE_PADDING: 5,
  TITLE_HEIGHT: 24,
  BORDER_COLOR: DATA.disabled ? '#febcbc' : '#85a5ff',
  BACKGROUND_COLOR: DATA.disabled ? '#febcbc' : DATA.step?.is_merge ? '#7ccbff' : '#fff'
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
          {{ DATA.step?.name ?? DATA.name }}
        </span>
        <n-button text @click="onOpenDetailModal">
          <i-ci-settings width="20px" height="20px" />
        </n-button>
      </div>
    </div>
  </div>
</template>
