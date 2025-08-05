<script setup lang="ts">
// 修改的色板组件
import { assign, entries, isNil, keys } from 'lodash'
import { NButton, NColorPicker, NInputNumber, NSelect, type SelectRenderLabel } from 'naive-ui'
import { useDraggable } from '@vueuse/core'
import { computed, h, nextTick, onMounted, ref, watch } from 'vue'

type Scheme = SARecord & { __min: number; __max: number }

const props = defineProps<{
  title: string
  /** key: => color_code: string, key 会被展示到卡片上，color_code 会被填充到卡片中 */
  scheme: Scheme
  /** 调色板 */
  palettes?: SRecord<{
    name: string
    colors: string[]
    value: string
  }>
  /** key 的顺序：key: => :number */
  paletteMap?: SRecord<number | string>
  callback: (schema: SSRecord, naColor?: string) => void
  naColor?: string
  names?: SARecord
}>()
const emit = defineEmits(['update:naColor'])
const naColor = ref(props.naColor)

const palette = ref('default')
const defaultScheme = ref<Scheme>({ __max: 0, __min: 0 })
// const defaultScheme = ref<SSRecord>({})
const DEFAULT_SCHEMA: SSRecord = {}

const isDark = ref(false)
const hasThemeDependentColors = ref(false)

onMounted(() => {
  keys(props.scheme).forEach(k => {
    if (isNil(props.scheme[k])) {
      defaultScheme.value[k] = '#fff'
    } else {
      defaultScheme.value[k] = props.scheme[k]
      DEFAULT_SCHEMA[k] = props.scheme[k]
    }
  })
})

// make color picker component movable.
const cardRef = ref<HTMLElement>()
const { style } = useDraggable(cardRef, { initialValue: { x: 300, y: 400 } })

const shouldShowKey = (key: string) => {
  if (key.startsWith('__')) return false
  if (isDark.value) {
    if (key.endsWith('(light theme)')) return false
  } else {
    if (key.endsWith('(dark theme)')) return false
  }
  return true
}

const keyDisplayName = (key: string) => {
  if (props.names) return props.names[key]
  if (key.endsWith('theme)')) {
    return key.substring(0, key.lastIndexOf(' ('))
  }
  return key
}

// 切换调色板时对应的颜色值数组
const currentColors = computed(() => {
  return props.palettes && palette.value ? props.palettes[palette.value].colors : []
})
watch(palette, v => {
  if (v === 'default') {
    assign(defaultScheme.value, DEFAULT_SCHEMA)
  } else {
    entries(props.paletteMap).forEach(([name, idx]) => {
      if (typeof idx === 'number') {
        defaultScheme.value[name] = currentColors.value[idx]
      } else {
        defaultScheme.value[name] = idx
      }
    })
  }
})

const isCardVisible = ref(false)
const toggleCardVisible = () => {
  isCardVisible.value = !isCardVisible.value
  hasThemeDependentColors.value = keys(defaultScheme.value).some(k => k.endsWith('theme)'))
}

const checkRange = (data: { __min: number; __max: number }, isMin: boolean) => {
  if (data.__min >= data.__max) {
    nextTick(() => {
      if (isMin) data.__min = data.__max - 1
      else data.__max = data.__min + 1
    })
  }
}

const paletteOptions = computed(() => entries(props.palettes).map(([value, data]) => ({ label: data.name, value })))

const renderOption: SelectRenderLabel = option => {
  const label = option.label as string
  const colors = props.palettes ? props.palettes[option.value as string].colors : []
  return h(
    'div',
    {
      style: {
        display: 'flex',
      },
    },
    [
      h('div', { style: { width: '80px' } }, label),
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #bbb',
          },
        },
        colors.map(v =>
          h('div', {
            style: {
              width: '20px',
              height: '19px',
              backgroundColor: v,
            },
          })
        )
      ),
    ]
  )
}

watch(defaultScheme, d => props.callback(d, naColor.value), { deep: true })
</script>

<template>
  <NButton class="w-full" size="small" type="primary" @click="toggleCardVisible">{{ props.title }}</NButton>
  <div :style="{ display: isCardVisible ? 'block' : 'none' }">
    <div ref="cardRef" :style="style" style="position: fixed" class="border rounded cursor-move">
      <NCard :title="props.title" closable embedded @close="toggleCardVisible" class="w-600px border">
        <template v-if="props.palettes">
          <div class="pt-2 pb-1">
            <div class="pb-2">Color palette:</div>
            <NSelect v-model:value="palette" :options="paletteOptions" :render-label="renderOption"></NSelect>
            <div class="mt-3">
              Color palettes other than "Default" are not optimized for the dark theme. Please consider using light
              themes.
            </div>
          </div>
          <div style="margin: 0 -1rem">
            <hr />
          </div>
        </template>

        <div class="flex flex-wrap mt-4">
          <div v-for="k in keys(defaultScheme)" :key="k" class="mr-2 mb-1">
            <template v-if="shouldShowKey(k)">
              <NColorPicker v-model:value="defaultScheme[k]" w="100px">
                <template #label>
                  <n-tooltip>
                    <template #trigger>
                      <div class="w-80px overflow-hidden overflow-ellipsis">
                        {{ keyDisplayName(k) }}
                      </div>
                    </template>
                    {{ keyDisplayName(k) }}
                  </n-tooltip>
                </template>
              </NColorPicker>
            </template>
          </div>
        </div>

        <div v-if="props.naColor" class="mt-2">
          <NColorPicker v-model:value="naColor" @update:value="emit('update:naColor', naColor)" w="100px">
            <template #label>Color for N/A</template>
          </NColorPicker>
        </div>

        <div class="mt-2" style="width: 50%" v-if="'__min' in defaultScheme">
          <div class="my-2 ml-2">Value range:</div>
          <div class="space-y-2">
            <n-form-item label="Minimum" label-placement="left" :label-width="80" :show-feedback="false">
              <NInputNumber v-model:value="defaultScheme.__min" @update:value="checkRange(defaultScheme, true)" />
            </n-form-item>
            <n-form-item label="Maximum" label-placement="left" :label-width="80" :show-feedback="false">
              <NInputNumber v-model:value="defaultScheme.__max" @update:value="checkRange(defaultScheme, false)" />
            </n-form-item>
          </div>
        </div>
        <div class="mt-3" v-if="hasThemeDependentColors">Some colors are only applied to the current theme.</div>
      </NCard>
    </div>
  </div>
</template>
