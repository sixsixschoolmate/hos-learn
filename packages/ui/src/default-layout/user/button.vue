<script setup lang="ts">
import { computed, toRefs,h } from 'vue';
import { useRouter } from 'vue-router';
import { NCard, NPopover, NAvatar, NTag, NMenu, NDivider, type MenuOption, NIcon } from 'naive-ui';
import { ILogout } from '@bios/ui-br/iconset1';
import DefaultAvatar from './avatar.png';

export interface Props {
  user?: {
    name: string
    email: string
    organization: { name: string }
  }
  version?: number[]
}

const props = defineProps<Props>()
const { user } = toRefs(props)
const showOrgInfo: boolean | undefined = BIOS.ui.showOrgInfo
const cardContentStyle = { width: '200px' }



const router = useRouter()

const userStore = BIOS.pinia.useCurrentUserStore()
const menuOptions = computed<MenuOption[]>(() => [
  {
    label: () =>
      h(
        'a',
        {
          onClick: async () => {
            userStore.logout()
            setTimeout(() => router.push('/login'), 100)
          },
        },
        '退出登录'
      ),
    key: 'Logout',
    icon: () => h(NIcon, null, { default: () => h(ILogout) })
  },
])
</script>

<template>
  <div class="fx-l pl-4">
    <div class="fy-r mr-3">
      <span class="text-1rem" style="line-height: 1.2rem">{{ user?.name }}</span>
      <span class="text-[0.5rem]" style="line-height: 1rem">{{ user?.email }}</span>
    </div>
    <n-popover trigger="hover" placement="bottom-end" :show-arrow="false">
      <template #trigger>
        <n-avatar round size="small" :src="DefaultAvatar" class="cursor-pointer" />
      </template>
      <n-card :bordered="false" content-style="padding:4px;padding-top:16px" :style="cardContentStyle"
        class="rounded-md">
        <div class="fy-c sy-2">
          <n-avatar round :size="80" :src="DefaultAvatar" class="cursor-pointer" />
          <div class="fx-l sx-2">
            <span text="1.2rem">{{ user?.name }}</span>
          </div>
          <template v-if="user?.email">
            <span text="0.8rem">{{ user?.email }}</span>
          </template>
          <template v-if="showOrgInfo && user?.organization.name">
            <n-tag type="info" class="fx-c w-150px h-32px rounded-4px">
              {{ user?.organization.name }}
            </n-tag>
          </template>
        </div>
        <n-divider style="margin-bottom: 16px" />
        <div class="w-full fy-l">
          <n-menu :options="menuOptions" class="w-full" />
        </div>
        <div v-if="props.version" class="fy-c">
          <n-divider style="margin: 0" />
          <span class="mt-2">Version {{ props.version.join('.') }}</span>
        </div>
      </n-card>
    </n-popover>
  </div>
</template>
