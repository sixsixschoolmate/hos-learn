<template>
  <n-card content-style="padding:16px">
    <n-collapse :default-expanded-names="dataList.map(d => d.name)">
      <n-collapse-item v-for="d in dataList" :key="d.name" :title="d.name" :name="d.name" style="margin-left: 0">
        <div class="space-y-2">
          <div v-if="d.isNumber && d.hasValues">
            <span class="fx-l space-x-2">
              <n-checkbox v-model:checked="d.useNumber" />
              <span>Is continuous number</span>
            </span>
          </div>
          <div v-if="d.useNumber" class="space-y-2">
            <span class="fx-l space-x-2">
              <n-checkbox v-model:checked="d.useGroup" />
              <span>Use groups</span>
            </span>

            <div v-if="d.useGroup" class="space-y-2">
              <span class="fx-l space-x-2">
                <n-checkbox v-model:checked="d.useThres" />
                <span>Custom ranges for groups</span>
              </span>
              <div v-if="d.useThres" class="space-y-2">
                <n-input-group>
                  <n-input-number v-model:value="d.min" size="small" disabled />
                  <n-tag checkable v-model:checked="d.minDistinct" select="none" class="w-79px fx-c">Distinct</n-tag>
                </n-input-group>
                <n-input-group v-for="(_, i) in d.thres" :key="i">
                  <n-input-number v-model:value="d.thres[i]" size="small" @focus="d.thresFocusIndex = i" />
                  <n-button type="error" size="small" @click="d.thres = d.thres.filter((_, j) => j !== i)">
                    Remove
                  </n-button>
                </n-input-group>
                <n-input-group>
                  <n-input-number v-model:value="d.max" size="small" disabled />
                  <n-tag checkable v-model:checked="d.maxDistinct" select="none" class="w-79px fx-c">Distinct</n-tag>
                </n-input-group>
                <n-button size="small" w="full" @click="addThres(d)">Add threshold</n-button>
              </div>
              <div v-else>
                <n-form-item label="Number of groups" label-placement="left" :show-feedback="false">
                  <n-input-number v-model:value="d.groupCount" size="small" w="full" />
                </n-form-item>
              </div>
            </div>

            <ColorPicker v-bind="(colorPickerProps1(d) as any)" />
          </div>
          <div v-else class="space-y-2">
            <Reorder v-bind="reorderProps(d)" />
            <ColorPicker v-bind="(colorPickerProps2(d) as any)" />
          </div>
        </div>
      </n-collapse-item>
    </n-collapse>
  </n-card>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import ColorPicker from './ColorPicker.vue'
import Reorder from './Reorder.vue'

interface DataItem {
  name: string
  isNumber: boolean
  hasValues: boolean
  useNumber: boolean
  useGroup: boolean
  useThres: boolean
  min: number
  minDistinct: boolean
  max: number
  maxDistinct: boolean
  thres: number[]
  thresFocusIndex: number
  groupCount: number
  colorStart: string
  colorEnd: string
  rangeMin: number
  rangeMax: number
  values: string[]
  colorMap: SSRecord
}

const props = defineProps<{
  data: DataItem[]
  callback: (obj: any) => void
}>()

const dataList = reactive([...props.data])
watch(dataList, ds => props.callback(ds), { deep: true })

const addThres = (d: DataItem) => {
  if (typeof d.thresFocusIndex !== 'number') {
    d.thres.push(d.thres.length === 0 ? d.min : d.thres[d.thres.length - 1])
  } else if (d.thres.length === 0) {
    d.thres.push(d.min)
  } else {
    const pref = d.thres.slice(0, d.thresFocusIndex + 1)
    const suff = d.thres.slice(d.thresFocusIndex + 1, d.thres.length)
    d.thres = [...pref, pref[pref.length - 1], ...suff]
  }
}

const colorPickerProps1 = (d: DataItem) => {
  return {
    title: 'Set Colors',
    scheme: {
      Start: d.colorStart,
      End: d.colorEnd,
      ...(d.useGroup
        ? {}
        : {
          __min: d.rangeMin,
          __max: d.rangeMax,
        }),
    },
    callback: (scheme: SARecord) => {
      d.colorStart = scheme.Start
      d.colorEnd = scheme.End
      if (!d.useGroup) {
        d.rangeMin = scheme.__min
        d.rangeMax = scheme.__max
      }
    },
  }
}

const reorderProps = (d: DataItem) => {
  return {
    title: 'Reorder',
    array: d.values,
    callback: (vs: DataItem['values']) => {
      d.values = vs
    },
  }
}

const colorPickerProps2 = (d: DataItem) => {
  return {
    title: 'Set Colors',
    scheme: d.colorMap,
    callback: (scheme: DataItem['colorMap']) => {
      d.colorMap = scheme
    },
  }
}
</script>
