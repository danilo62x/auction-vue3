<template>
  <EmptyState v-if="!rows.length" icon="gavel" :title="t('lot.historyEmpty')" :description="t('lot.historyEmptyDesc')" />

  <ul v-else class="divide-y divide-themed">
    <li v-for="row in rows" :key="row.bid.id" class="flex items-center gap-3 py-3">
      <Avatar :src="row.bidder?.avatar" :name="row.bidder?.name" size="sm" />
      <div class="min-w-0 flex-1">
        <p class="flex flex-wrap items-center gap-1.5 text-sm font-medium text-heading">
          <span class="truncate">{{ row.name }}</span>
          <Badge v-if="row.mine" color="brand">{{ t('lot.you') }}</Badge>
          <span v-if="row.bid.auto" class="inline-flex items-center gap-1 text-xs font-normal text-muted">
            <IconBase name="zap" :size="12" />
            {{ t('lot.auto') }}
          </span>
        </p>
        <p class="text-xs text-muted">{{ formatDateTime(row.bid.at, locale) }}</p>
      </div>
      <div class="shrink-0 text-right">
        <p class="text-sm font-semibold" :class="row.bid.canceled ? 'text-muted line-through' : 'text-heading'">
          {{ formatCurrency(row.bid.amount, locale) }}
        </p>
        <span v-if="row.bid.canceled" class="text-xs text-error-500">{{ t('lot.canceled') }}</span>
        <span v-else-if="row.bid.id === leadingId" class="text-xs font-medium text-success-600">
          {{ t('lot.leading') }}
        </span>
      </div>
      <button
        v-if="props.cancelable && !row.bid.canceled"
        type="button"
        :title="t('lotEditor.bids.cancel')"
        :aria-label="t('lotEditor.bids.cancel')"
        class="shrink-0 rounded-lg border border-themed p-2 text-muted transition hover:border-error-300 hover:text-error-500"
        @click="emit('cancel', row.bid)"
      >
        <IconBase name="ban" :size="15" />
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuctionStore } from '@/stores/auction'
import { VISITOR_BIDDER_ID } from '@/data/mock'
import { allBidsOfLot, bidderById, bidsOfLot, topBid } from '@/data/query'
import { formatCurrency, formatDateTime } from '@/lib/format'
import type { Bid } from '@/data/types'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    lotId: number
    /** Esconde o nome completo dos outros participantes (site público). */
    mask?: boolean
    /** Inclui lances cancelados (área do leiloeiro). */
    withCanceled?: boolean
    limit?: number
    /** Mostra o botão de cancelar lance (área do leiloeiro). */
    cancelable?: boolean
  }>(),
  { mask: true, withCanceled: false, cancelable: false }
)

const emit = defineEmits<{ cancel: [bid: Bid] }>()

const { t, locale } = useI18n()
const store = useAuctionStore()

/** "Marina Duarte" vira "M***a D***e" na vitrine pública. */
function maskName(name: string): string {
  return name
    .split(' ')
    .map((part) => (part.length <= 2 ? part : `${part[0]}***${part[part.length - 1]}`))
    .join(' ')
}

const leadingId = computed(() => topBid(store.bids, props.lotId)?.id)

const rows = computed(() => {
  const list = props.withCanceled ? allBidsOfLot(store.bids, props.lotId) : bidsOfLot(store.bids, props.lotId)
  const sliced = props.limit ? list.slice(0, props.limit) : list
  return sliced.map((bid) => {
    const bidder = bidderById(store.bidders, bid.bidderId)
    const mine = bid.bidderId === VISITOR_BIDDER_ID
    const name = bidder ? (props.mask && !mine ? maskName(bidder.name) : bidder.name) : '—'
    return { bid, bidder, mine, name }
  })
})
</script>
