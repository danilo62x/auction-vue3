<template>
  <Badge :color="LOT_COLOR[status]" dot>{{ t(`status.lot.${LOT_KEY[status]}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { LotStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const LOT_COLOR: Record<LotStatus, Color> = {
  aberto: 'success',
  arrematado: 'brand',
  'sem-lance': 'gray',
  retirado: 'error',
}

/** `sem-lance` vira `semLance` para não usar hífen na chave de tradução. */
const LOT_KEY: Record<LotStatus, string> = {
  aberto: 'aberto',
  arrematado: 'arrematado',
  'sem-lance': 'semLance',
  retirado: 'retirado',
}

defineProps<{ status: LotStatus }>()

const { t } = useI18n()
</script>
