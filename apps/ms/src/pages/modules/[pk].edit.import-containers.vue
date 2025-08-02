<script lang="ts">
const navi = (obj?: BModule) => BIOS.navi.edit('modules', obj, ['导入镜像'])
navi()
</script>

<script setup lang="ts">
import { useRoutePk } from '@bios/request/use';
import { ModelDataImportCard } from '@bios/ui/models';
import { moduleApi, moduleContainerApi } from '@/api';

const pk = useRoutePk()
useRequest(() => moduleApi.retrieve(pk, { fields: "id,name" }).then(navi))
</script>

<template>
  <ModelDataImportCard :api="moduleContainerApi" />
</template>
