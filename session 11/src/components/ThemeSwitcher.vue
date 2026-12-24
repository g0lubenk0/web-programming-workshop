<script setup>
import { computed } from 'vue'

import { THEME_OPTIONS, useUiStore } from '../stores/ui'

const ui = useUiStore()

const currentIcon = computed(() => {
  return (
    THEME_OPTIONS.find((option) => option.value === ui.themeMode)?.icon ??
    'brightness_auto'
  )
})
</script>

<template>
  <q-btn
    class="theme-btn"
    flat
    dense
    round
    :icon="currentIcon"
    aria-label="Настройки темы"
  >
    <q-tooltip>Тема оформления</q-tooltip>

    <q-menu auto-close>
      <q-list class="theme-menu" style="min-width: 240px">
        <q-item-label header>Тема оформления</q-item-label>

        <q-item
          v-for="option in THEME_OPTIONS"
          :key="option.value"
          clickable
          v-ripple
          role="menuitemradio"
          :aria-checked="ui.themeMode === option.value"
          :active="ui.themeMode === option.value"
          active-class="theme-option--active"
          @click="ui.setThemeMode(option.value)"
        >
          <q-item-section avatar>
            <q-icon :name="option.icon" />
          </q-item-section>

          <q-item-section>
            <q-item-label>{{ option.label }}</q-item-label>
            <q-item-label caption>{{ option.hint }}</q-item-label>
          </q-item-section>

          <q-item-section side>
            <q-icon
              :name="
                ui.themeMode === option.value
                  ? 'radio_button_checked'
                  : 'radio_button_unchecked'
              "
            />
          </q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>
