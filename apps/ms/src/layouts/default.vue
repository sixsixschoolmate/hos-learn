<script setup lang="ts">
import { DefaultLayout, DefaultMainMenu, DefaultMainHeader, type UserButtonProps } from '@bios/ui/default-layout'
import { menuOptions } from '../menus/options'
import { useCurrentUserStore } from '@/store/user'

const userStore = useCurrentUserStore()
const user = computed(() => userStore.user)
const userButtonProps = computed<UserButtonProps>(() => ({
  user: {
    name: user.value?.username,
    email: user.value?.email,
    organization: { name: user.value?.organization?.name }
  },
}))
</script>

<template>
  <DefaultLayout>
    <template #menu>
      <DefaultMainMenu :menu-options="menuOptions" logo-path="/logo.png" title="Bio Smart Platform" />
    </template>
    <template #header>
      <DefaultMainHeader :user-button-props="userButtonProps" />
    </template>
  </DefaultLayout>
</template>
