<template>
  <RouterLink
    v-if="view === 'list'"
    :to="`/lote/${lot.slug}`"
    class="surface-card flex gap-4 rounded-xl border p-3 transition hover:shadow-theme-md"
  >
    <img
      :src="auImage(lot.seeds[0] ?? lot.slug, 240, 200)"
      :alt="lot.title"
      loading="lazy"
      class="h-24 w-28 shrink-0 rounded-lg object-cover sm:w-32"
    />
    <div class="flex min-w-0 flex-1 flex-col justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs text-muted">
          {{ t('lot.number', { number: lot.number }) }}{{ category ? ` · ${category.name}` : '' }}
        </p>
        <h3 class="mt-0.5 line-clamp-2 font-semibold text-heading">{{ lot.title }}</h3>
      </div>
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div class="min-w-0">
          <p class="text-xs text-muted">{{ hasBids ? t('lot.currentPrice') : t('lot.startPrice') }}</p>
          <p class="truncate text-lg font-bold text-heading">{{ formatCurrency(price, locale) }}</p>
        </div>
        <div class="flex flex-col items-end gap-1">
          <Countdown v-if="live" :target="lot.closesAt" size="sm" with-icon />
          <LotStatusPill v-else :status="lot.status" />
          <span class="text-xs text-muted">{{ t('common.bidsCount', { count }, count) }}</span>
        </div>
      </div>
    </div>
  </RouterLink>

  <div
    v-else
    class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-lg"
  >
    <RouterLink :to="`/lote/${lot.slug}`" class="relative block">
      <img
        :src="cover"
        :alt="lot.title"
        loading="lazy"
        class="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
      />
      <span class="absolute left-3 top-3">
        <span
          v-if="live"
          class="inline-flex items-center gap-1.5 rounded-full bg-gray-900/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur"
        >
          <IconBase name="gavel" :size="12" />
          {{ t('lot.number', { number: lot.number }) }}
        </span>
        <LotStatusPill v-else :status="lot.status" />
      </span>
      <span class="absolute right-3 top-3">
        <WatchButton :lot-id="lot.id" />
      </span>
    </RouterLink>

    <div class="flex min-w-0 flex-1 flex-col p-4">
      <p v-if="showAuction && auction" class="truncate text-xs text-muted">{{ auction.title }}</p>
      <RouterLink :to="`/lote/${lot.slug}`" class="min-w-0">
        <h3
          class="line-clamp-2 font-semibold text-heading transition group-hover:text-brand-600 dark:group-hover:text-brand-400"
        >
          {{ lot.title }}
        </h3>
      </RouterLink>
      <p v-if="category" class="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
        <IconBase :name="category.icon" :size="13" />
        <span class="truncate">{{ category.name }}</span>
      </p>

      <div class="mt-4 flex items-end justify-between gap-3">
        <div class="min-w-0">
          <p class="text-xs text-muted">{{ hasBids ? t('lot.currentPrice') : t('lot.startPrice') }}</p>
          <p class="truncate text-lg font-bold text-heading">{{ formatCurrency(price, locale) }}</p>
        </div>
        <span class="shrink-0 text-xs text-muted">{{ t('common.bidsCount', { count }, count) }}</span>
      </div>

      <div class="mt-4 flex items-center justify-between gap-2 border-t border-themed pt-3">
        <Countdown v-if="live" :target="lot.closesAt" size="sm" with-icon />
        <span
          v-else-if="lot.status === 'arrematado'"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400"
        >
          <IconBase name="award" :size="14" />
          {{ formatCurrency(topBid(store.bids, lot.id)?.amount ?? price, locale) }}
        </span>
        <span v-else class="text-xs text-muted">{{ t('countdown.ended') }}</span>
        <RouterLink
          :to="`/lote/${lot.slug}`"
          class="inline-flex items-center gap-1 text-xs font-medium text-brand-500 transition hover:text-brand-600"
        >
          {{ t('common.details') }}
          <IconBase name="chevron-right" :size="13" />
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuctionStore } from '@/stores/auction'
import { auImage } from '@/data/mock'
import { auctionById, bidCount, categoryById, currentPrice, topBid } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import type { Lot } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import Countdown from './Countdown.vue'
import WatchButton from './WatchButton.vue'
import LotStatusPill from './LotStatusPill.vue'

const props = withDefaults(
  defineProps<{
    lot: Lot
    /** Mostra o nome do pregão acima do título. */
    showAuction?: boolean
    view?: 'grid' | 'list'
  }>(),
  { showAuction: false, view: 'grid' }
)

const { t, locale } = useI18n()
const store = useAuctionStore()

const category = computed(() => categoryById(store.categories, props.lot.categoryId))
const auction = computed(() => auctionById(store.auctions, props.lot.auctionId))
const price = computed(() => currentPrice(props.lot, store.bids))
const count = computed(() => bidCount(store.bids, props.lot.id))
const hasBids = computed(() => count.value > 0)
const live = computed(() => props.lot.status === 'aberto' && auction.value?.status === 'aberto')
const cover = computed(() => auImage(props.lot.seeds[0] ?? props.lot.slug, 640, 480))
</script>
