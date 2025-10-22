<script setup lang="ts">
import { UserLoginCard } from '@bios/ui/chore'
import { userApi } from '@/api'

const userStore = BIOS.pinia.useCurrentUserStore()
const { data: organizations } = useRequest(async () => {
  const prelogin = await userApi.prelogin()
  if (prelogin?.system_token) {
    userStore.stateData = { system_token: prelogin.system_token } as any
    return await userApi.getAvailableOrganizations()
  }
})

</script>

<template>
  <UserLoginCard v-if="organizations" :organizations="organizations" :login="userStore.login"
    :get-user-data="() => userStore.user" />
</template>

<route lang="yaml">
meta:
  layout: 'empty'
  allowUnauthenticatedAccess: false
</route>
