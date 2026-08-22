<template>
  <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-6">
      <h1 class="text-title-sm font-bold text-heading">{{ t('myBids.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('myBids.subtitle') }}</p>
      <p class="mt-2 text-xs text-muted">{{ t('myBids.summary', { count: rows.length }, rows.length) }}</p>
    </header>

    <div class="mb-6 flex flex-wrap gap-2">
      <button
        v-for="item in GROUPS"
        :key="item.value"
        type="button"
        class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition"
        :class="
          group === item.value
            ? 'bg-brand-500 text-white'
            : 'surface-card border border-themed text-body hover:text-heading'
        "
        @click="group = item.value"
      >
        <IconBase :name="item.icon" :size="15" />
        {{ t(`myBids.tabs.${item.value}`) }}
        <span
          class="rounded-full px-1.5 text-xs font-semibold"
          :class="group === item.value ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-800'"
        >
          {{ myLotsByGroup(rows, item.value).length }}
        </span>
      </button>
    </div>

    <ul v-if="visible.length" class="flex flex-col gap-4">
      <li v-for="row in visible" :key="row.lot.id" class="surface-card rounded-2xl border p-4">
        <div class="flex flex-col gap-4 sm:flex-row">
          <RouterLink :to="`/lote/${row.lot.slug}`" class="shrink-0">
            <img
              :src="auImage(row.lot.seeds[0] ?? row.lot.slug, 240, 200)"
              :alt="row.lot.title"
              loading="lazy"
              class="h-24 w-full rounded-xl object-cover sm:w-36"
            />
          </RouterLink>

          <div class="min-w-0 flex-1">
            <p class="truncate text-xs text-muted">{{ auctionOf(row).title }}</p>
            <RouterLink
              :to="`/lote/${row.lot.slug}`"
              class="mt-0.5 block truncate font-semibold text-heading transition hover:text-brand-600 dark:hover:text-brand-400"
            >
              {{ row.lot.title }}
            </RouterLink>

            <div class="mt-3 grid gap-3 sm:grid-cols-3">
              <div class="min-w-0">
                <p class="text-xs text-muted">{{ t('myBids.yourBid') }}</p>
                <p class="truncate text-sm font-semibold text-heading">
                  {{ formatCurrency(row.myBid.amount, locale) }}
                </p>
              </div>
              <div class="min-w-0">
                <p class="text-xs text-muted">{{ t('myBids.leadingBid') }}</p>
                <p class="truncate text-sm font-semibold" :class="ACCENT[row.group]">
                  {{ formatCurrency(row.leading.amount, locale) }}
                </p>
              </div>
              <div class="min-w-0">
                <template v-if="row.group === 'arrematado' && awardOf(row)">
                  <p class="text-xs text-muted">{{ t('myBids.totalDue') }}</p>
                  <p class="truncate text-sm font-semibold text-heading">
                    {{ formatCurrency(awardOf(row)!.amount + awardOf(row)!.commission, locale) }}
                  </p>
                </template>
                <template v-else-if="row.group === 'coberto'">
                  <p class="text-xs text-muted">{{ t('myBids.behind') }}</p>
                  <p class="truncate text-sm font-semibold text-warning-600">
                    {{ formatCurrency(behindOf(row), locale) }}
                  </p>
                </template>
                <template v-else>
                  <p class="text-xs text-muted">{{ t('common.status') }}</p>
                  <p class="truncate text-sm font-semibold text-success-600">{{ t('bid.winning') }}</p>
                </template>
              </div>
            </div>

            <p v-if="row.group === 'arrematado' && awardOf(row)" class="mt-2 text-xs text-muted">
              {{ t('myBids.commission') }}: {{ formatCurrency(awardOf(row)!.commission, locale) }}
            </p>
          </div>

          <div
            class="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center"
          >
            <Countdown v-if="isLive(row)" :target="row.lot.closesAt" size="sm" with-icon />
            <LotStatusPill v-else :status="row.lot.status" />
            <RouterLink
              :to="`/lote/${row.lot.slug}`"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {{ row.group === 'coberto' && isLive(row) ? t('myBids.coverIt') : t('common.details') }}
              <IconBase name="arrow-right" :size="15" />
            </RouterLink>
          </div>
        </div>
      </li>
    </ul>

    <div v-else class="surface-card rounded-2xl border">
      <EmptyState icon="gavel" :title="t('myBids.empty')" :description="t('myBids.emptyDesc')">
        <template #action>
          <RouterLink
            to="/leiloes"
            class="inline-flex h-11 items-center rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('myBids.emptyCta') }}
          </RouterLink>
        </template>
      </EmptyState>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { auImage, VISITOR_BIDDER_ID } from '@/data/mock'
import { auctionById, awardOfLot, myLots, myLotsByGroup, type MyLotRow } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import type { MyBidGroup } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Countdown from '@/components/au/Countdown.vue'
import LotStatusPill from '@/components/au/LotStatusPill.vue'

const GROUPS: { value: MyBidGroup; icon: string }[] = [
  { value: 'ganhando', icon: 'trending-up' },
  { value: 'coberto', icon: 'trending-down' },
  { value: 'arrematado', icon: 'award' },
]

const ACCENT: Record<MyBidGroup, string> = {
  ganhando: 'text-success-600',
  coberto: 'text-warning-600',
  arrematado: 'text-brand-600 dark:text-brand-400',
}

const { t, locale } = useI18n()
usePageTitle(() => t('myBids.title'))

const store = useAuctionStore()

const rows = computed(() => myLots(store.lots, store.bids, VISITOR_BIDDER_ID))
const group = ref<MyBidGroup>('ganhando')
const visible = computed(() => myLotsByGroup(rows.value, group.value))

const auctionOf = (row: MyLotRow) => auctionById(store.auctions, row.lot.auctionId) ?? { title: '', status: '' }
const awardOf = (row: MyLotRow) => awardOfLot(store.awards, row.lot.id)
const behindOf = (row: MyLotRow) => Math.max(0, row.leading.amount + row.lot.increment - row.myBid.amount)
const isLive = (row: MyLotRow) =>
  row.lot.status === 'aberto' && auctionById(store.auctions, row.lot.auctionId)?.status === 'aberto'
</script>
