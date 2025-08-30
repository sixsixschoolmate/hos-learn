<script setup lang="ts">
import { ModuleAlgoParamForm } from '../../../module'
defineProps<{ step: BPipelineStep }>()
const formInst = ref()
const validate = async () => ({ params: await formInst.value?.validate() })
defineExpose({ validate })
</script>

<template>
  <ModuleAlgoParamForm ref="formInst" :params="step.module.params" />
</template>
