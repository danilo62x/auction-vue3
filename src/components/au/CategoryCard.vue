<template>
  <RouterLink
    :to="`/leiloes?categoria=${category.slug}`"
    class="surface-card group flex items-center gap-4 rounded-2xl border p-4 transition hover:shadow-theme-md"
  >
    <span
      class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
      :style="{ backgroundColor: `${category.color}1f`, color: category.color }"
    >
      <IconBase :name="category.icon" :size="22" />
    </span>
    <span class="min-w-0 flex-1">
      <span
        class="block truncate font-semibold text-heading transition group-hover:text-brand-600 dark:group-hover:text-brand-400"
      >
        {{ category.name }}
      </span>
      <span class="block text-xs text-muted">{{ t('home.categories.lots', { count }, count) }}</span>
    </span>
    <IconBase name="chevron-right" :size="16" class-name="shrink-0 text-gray-400" />
  </RouterLink>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Category } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{
  category: Category
  count: number
}>()

const { t } = useI18n()
</script>
