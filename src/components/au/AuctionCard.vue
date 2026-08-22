<template>
  <div class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-lg">
    <RouterLink :to="`/leilao/${auction.slug}`" class="relative block">
      <img
        :src="auImage(auction.coverSeed, 800, 450)"
        :alt="auction.title"
        loading="lazy"
        class="aspect-[16/9] w-full object-cover"
      />
      <span class="absolute left-3 top-3">
        <AuctionStatusPill :status="auction.status" />
      </span>
    </RouterLink>

    <div class="flex min-w-0 flex-1 flex-col p-5">
      <RouterLink :to="`/leilao/${auction.slug}`" class="min-w-0">
        <h3
          class="line-clamp-2 text-lg font-semibold text-heading transition group-hover:text-brand-600 dark:group-hover:text-brand-400"
        >
          {{ auction.title }}
        </h3>
      </RouterLink>
      <p class="mt-2 line-clamp-2 text-sm text-muted">{{ auction.description }}</p>

      <dl class="mt-4 grid grid-cols-2 gap-3 text-xs">
        <div class="min-w-0">
          <dt class="text-muted">{{ t('auctions.opensAt') }}</dt>
          <dd class="truncate font-medium text-body">{{ formatDate(auction.opensAt, locale) }}</dd>
        </div>
        <div class="min-w-0">
          <dt class="text-muted">{{ t('auctions.closesAt') }}</dt>
          <dd class="truncate font-medium text-body">{{ formatDate(auction.closesAt, locale) }}</dd>
        </div>
        <div class="min-w-0">
          <dt class="text-muted">{{ t('auctions.auctioneer') }}</dt>
          <dd class="truncate font-medium text-body">{{ auctioneer?.name ?? '—' }}</dd>
        </div>
        <div class="min-w-0">
          <dt class="text-muted">{{ t('auctions.commission') }}</dt>
          <dd class="truncate font-medium text-body">{{ auction.commissionPercent }}%</dd>
        </div>
      </dl>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-themed pt-4">
        <span class="inline-flex items-center gap-1.5 text-xs text-muted">
          <IconBase name="package" :size="14" />
          {{ t('common.lotsCount', { count }, count) }}
        </span>
        <Countdown v-if="auction.status === 'aberto'" :target="auction.closesAt" size="sm" with-icon />
        <Countdown v-if="auction.status === 'agendado'" :target="auction.opensAt" size="sm" mode="opens" with-icon />
        <span v-if="auction.status === 'encerrado'" class="text-xs text-muted">
          {{ formatDate(auction.closesAt, locale) }}
        </span>
      </div>

      <RouterLink
        :to="`/leilao/${auction.slug}`"
        class="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {{ t('auctions.view') }}
        <IconBase name="arrow-right" :size="15" />
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuctionStore } from '@/stores/auction'
import { auImage } from '@/data/mock'
import { auctioneerById, lotsOfAuction } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Auction } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import Countdown from './Countdown.vue'
import AuctionStatusPill from './AuctionStatusPill.vue'

const props = defineProps<{ auction: Auction }>()

const { t, locale } = useI18n()
const store = useAuctionStore()

const count = computed(() => lotsOfAuction(store.lots, props.auction.id).length)
const auctioneer = computed(() => auctioneerById(store.auctioneers, props.auction.auctioneerId))
</script>
