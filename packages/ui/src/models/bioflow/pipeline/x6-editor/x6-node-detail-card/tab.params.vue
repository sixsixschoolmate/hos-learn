<script setup lang="ts">
import { useNFormInstRef } from '@bios/utils/vue'
import { ModuleAlgoParamForm } from '../../../module'

defineProps<{ step: BPipelineStep }>()
const formInst = useNFormInstRef('formInst')
const validate = async () => ({ params: await formInst.value.validate() })
defineExpose({ validate })
</script>

<template>
  <ModuleAlgoParamForm ref="formInst" :params="step.module.params" />
</template>
