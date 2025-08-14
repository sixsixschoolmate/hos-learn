<script setup lang="ts">
// ModuleParamLabel
import { BrTooltip } from '@bios/ui-br'

interface Props {
  /** parameter object of unit  */
  param: BModuleParam
  /** whether to show param flag */
  showFlag?: boolean
}
const props = withDefaults(defineProps<Props>(), { showFlag: true })
const { param } = props
const viFlag = [param.flag, param.long_flag].filter(v => v).join('/')
</script>

<template>
  <BrTooltip :content="param.description">
    <div class="fx-l">
      <span>{{ param.name }}</span>
      <span v-if="showFlag && viFlag" class="ml-2 flex justify-end text-gray-500">
        ({{ viFlag }})
      </span>
    </div>
  </BrTooltip>
</template>
