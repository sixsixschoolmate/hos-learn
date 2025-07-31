<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { fromPairs, has, isFunction, sumBy } from 'lodash'
import { getRandomString } from '@bios/utils/random'
import { BrTooltip } from '../tooltip'
import ListReorderItem from './list-reorder-item.vue'
import type { OrderableFormColumn as Column } from './type'


interface Item extends SARecord {
  __id__?: string
}

interface Props {
  items?: Item[]
  columns: Column[]
  cols?: number
  deleteSpan?: number

  disableMove?: boolean
  disableDelete?: boolean
  disableCreate?: boolean

  bordered?: boolean
  header?: boolean

  createItem?: (columns: Column[]) => Item
}

const props = withDefaults(defineProps<Props>(), {
  cols: 24,
  deleteSpan: 1,
  disableMove: false,
  disableDelete: false,
  disableCreate: false,
  bordered: false,
  header: true,
})
const emit = defineEmits(['update:items'])

if (sumBy(props.columns, 'span') !== props.cols) {
  throw new Error('sum of spans is not equal to cols')
}

const list = ref<Item[]>(
  (props.items ?? []).map(d => {
    if (!d.__id__) d.__id__ = getRandomString(16)
    return d
  })
)
watch(
  list,
  arr => {
    emit('update:items', arr)
  },
  { deep: true }
)

const onMoveItem = (dragIndex: number, hoverIndex: number) => {
  if (props.disableMove) return
  const item = list.value[dragIndex]
  const arr = [...list.value]
  arr.splice(dragIndex, 1)
  arr.splice(hoverIndex, 0, item)
  list.value = arr
}

const onCreateItem = () => {
  if (props.createItem) {
    const item = props.createItem(props.columns)
    item.__id__ = new Date().getTime().toString()
    list.value.push(item as Item)
  } else {
    const item = fromPairs(
      props.columns.map(col => {
        const value = isFunction(col.default) ? col.default() : col.default ?? null
        return [col.key, value]
      })
    )
    item.__id__ = new Date().getTime().toString()
    list.value.push(item as Item)
  }
}

const onDeleteItem = (item: Item) => {
  if (props.disableDelete) return
  list.value = list.value.filter(d => d.__id__ !== item.__id__)
}

const labelPos = (v: Column['labelPos']) => {
  if (v === 'left') return 'flex-start'
  if (v === 'right') return 'flex-end'
  return 'center'
}

const cardProps = computed(() => ({
  bordered: props.bordered,
  contentStyle: {
    padding: props.bordered ? '4px' : 0,
  },
}))
</script>

<template>
  <n-card v-bind="cardProps">
    <slot name="title" :columns="columns">
      <n-grid v-if="header" x-gap="8" :cols="cols + deleteSpan" class="mb-2">
        <n-grid-item v-for="c in columns" :key="c.key" :span="c.span">
          <BrTooltip :content="c.tooltip">
            <n-tag :bordered="false" class="w-full flex items-center" :style="{ justifyContent: labelPos(c.labelPos) }">
              {{ c.label }}
            </n-tag>
          </BrTooltip>
        </n-grid-item>
      </n-grid>
    </slot>
    <slot name="reorder" :list="list" :cols="cols" :deleteSpan="deleteSpan">
      <ListReorderItem v-for="(d, i) in list" :key="d.__id__" :id="d.__id__!" :index="i" :move-card="onMoveItem">
        <n-grid x-gap="8" :cols="cols + deleteSpan">
          <n-grid-item v-for="c in columns" :key="`${d.__id__}-${c.key}`" :span="c.span" class="fx-c">
            <slot name="default" :column="c" :item="d">
              <n-input-number v-if="c.el === 'input-number'" v-model:value="d[c.key]" v-bind="c.elProps"
                :placeholder="c.label" />
              <n-switch v-else-if="c.el === 'switch'" v-model:value="d[c.key]" type="error" v-bind="c.elProps" />
              <n-input v-else-if="c.el === 'input'" v-model:value="d[c.key]" :placeholder="c.label"
                v-bind="c.elProps" />
              <n-select v-else-if="c.el === 'select'" v-model:value="d[c.key]" :placeholder="c.label"
                v-bind="c.elProps" />
              <template v-else>
                <component v-if="has(c, 'modelKey')" v-model:[c.modelKey!]="d[c.key]" :is="c.el" v-bind="c.elProps" />
                <component v-else v-model:value="d[c.key]" :is="c.el" v-bind="c.elProps" />
              </template>
            </slot>
          </n-grid-item>
          <n-grid-item v-if="!disableDelete" :span="1" class="fx-c">
            <n-button text type="warning" @click="onDeleteItem(d)">
              <i-material-symbols-delete-outline-rounded class="text-16px" />
            </n-button>
          </n-grid-item>
        </n-grid>
      </ListReorderItem>
    </slot>
    <n-grid x-gap="8" :cols="cols + deleteSpan">
      <n-grid-item :span="cols" class="fx-c">
        <slot v-if="!disableCreate" name="create" :list="list" :columns="columns">
          <n-button size="small" class="w-full" @click="onCreateItem">
            <slot name="create-icon">
              <i-material-symbols-add />
            </slot>
          </n-button>
        </slot>
      </n-grid-item>
    </n-grid>
  </n-card>
</template>
