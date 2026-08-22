<template>
  <Badge :color="AUCTION_COLOR[status]" dot>{{ t(`status.auction.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { AuctionStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const AUCTION_COLOR: Record<AuctionStatus, Color> = {
  agendado: 'warning',
  aberto: 'success',
  encerrado: 'gray',
}

defineProps<{ status: AuctionStatus }>()

const { t } = useI18n()
</script>
