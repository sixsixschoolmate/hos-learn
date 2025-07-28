<script setup lang="ts">
import { DefaultLayout, DefaultMainMenu, DefaultMainHeader, type UserButtonProps } from '@bios/ui/default-layout'
import { dataMenuOptions } from './menu-options'

const userButtonProps: UserButtonProps = {
    user: { name: "barwe", email: "barwe@gmail.com", org: { name: "BioSmart" } },
}

const menuOptions = dataMenuOptions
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
