<script setup lang="ts">
import { UserLoginCard } from '@bios/ui/chore'
import { useCurrentUserStore } from '@/store/user'
import { userApi } from '@/api'

const userStore = useCurrentUserStore()
const { data: organizations } = useRequest(userApi.getAvailableOrganizations)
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
