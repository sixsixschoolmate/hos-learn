<script setup lang="ts">
import { ModuleAlgoParamForm } from '../../../module'
defineProps<{ step: BPipelineStep }>()
const formInst = useTemplateRef("formInst")
const validate = async () => ({ params: await formInst.value?.validate() })
defineExpose({ validate })
</script>

<template>
  <ModuleAlgoParamForm ref="formInst" :data="step.module.params" />
</template>
