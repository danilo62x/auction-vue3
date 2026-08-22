<template>
  <button
    v-if="variant === 'full'"
    type="button"
    :aria-pressed="active"
    class="focus-ring inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition"
    :class="
      active
        ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
        : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
    "
    @click="toggle"
  >
    <IconBase name="bookmark" :size="16" />
    {{ active ? t('lot.watching') : t('lot.watch') }}
  </button>

  <button
    v-else
    type="button"
    :aria-pressed="active"
    :aria-label="active ? t('lot.watching') : t('lot.watch')"
    :title="active ? t('lot.watching') : t('lot.watch')"
    class="flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition"
    :class="
      active
        ? 'bg-brand-500 text-white'
        : 'bg-white/85 text-gray-700 hover:bg-white dark:bg-gray-900/80 dark:text-gray-200'
    "
    @click="toggle"
  >
    <IconBase name="bookmark" :size="16" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useWatchStore } from '@/stores/watch'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    lotId: number
    /** `icon` fica sobre a foto do card; `full` mostra o texto ao lado. */
    variant?: 'icon' | 'full'
  }>(),
  { variant: 'icon' }
)

const { t } = useI18n()
const watchStore = useWatchStore()
const ui = useUiStore()

const active = computed(() => watchStore.watched.includes(props.lotId))

/** Liga e desliga o acompanhamento do lote (lista do visitante). */
function toggle(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  const wasActive = active.value
  watchStore.toggleWatch(props.lotId)
  ui.notify(wasActive ? t('lot.watchRemoved') : t('lot.watchAdded'), wasActive ? 'info' : 'success')
}
</script>
