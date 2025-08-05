<script setup lang="ts">
import { useBlockedRetrieve } from '@bios/request/use'
import { ModelDetailFrame } from '@bios/ui/models'
import { BrTooltip } from '@bios/ui-br'
import { chartPreloadApi } from '@/api'

const operationKeys = ['edit', 'export', 'destroy']
const { record } = useBlockedRetrieve(chartPreloadApi.retrieve, 'CHART_PRELOAD', 'detail')
</script>

<template>
  <ModelDetailFrame bc-key='CHART_PRELOAD' v-model:record="record" :operation-keys="operationKeys"
    :api="chartPreloadApi">
    <template #extra-subtitle>
      <BrTooltip content="在其他脚本中如何使用此脚本？">
        <n-tag>
          <pre class="text-14px">oviz.{{ record?.key }}</pre>
        </n-tag>
      </BrTooltip>
    </template>
    <pre>{{ record?.content }}</pre>
  </ModelDetailFrame>
</template>
