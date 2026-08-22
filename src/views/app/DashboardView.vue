<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')" />

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        :title="t('dashboard.kpi.openLots')"
        :value="formatNumber(liveLots(store.lots, store.auctions).length, locale)"
        :hint="t('dashboard.kpi.openLotsHint')"
        icon="package"
        accent="brand"
      />
      <KpiCard
        :title="t('dashboard.kpi.bidsToday')"
        :value="formatNumber(bidsToday(store.bids), locale)"
        :hint="t('dashboard.kpi.bidsTodayHint')"
        icon="gavel"
        accent="info"
      />
      <KpiCard
        :title="t('dashboard.kpi.inDispute')"
        :value="formatCurrencyCompact(valueInDispute(store.lots, store.auctions, store.bids), locale)"
        :hint="t('dashboard.kpi.inDisputeHint')"
        icon="dollar"
        accent="success"
      />
      <KpiCard
        :title="t('dashboard.kpi.sellRate')"
        :value="formatPercent(sellThroughRate(store.lots), locale)"
        :hint="t('dashboard.kpi.sellRateHint')"
        icon="trending-up"
        accent="warning"
      />
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-3">
      <!-- ---- Lances por dia ---- -->
      <section class="surface-card min-w-0 rounded-2xl border p-5 xl:col-span-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.chart.title') }}</h2>
          <p class="text-xs text-muted">{{ t('dashboard.chart.hint', { count: DAYS }, DAYS) }}</p>
        </div>
        <div class="mt-4">
          <ApexChart type="area" :height="280" :series="chartSeries" :options="chartOptions" />
        </div>
      </section>

      <!-- ---- Lotes mais disputados ---- -->
      <section class="surface-card min-w-0 rounded-2xl border p-5">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.hottest') }}</h2>
        <ul v-if="hottest.length" class="mt-4 space-y-4">
          <li v-for="lot in hottest" :key="lot.id" class="min-w-0">
            <div class="flex items-center justify-between gap-3">
              <RouterLink
                :to="`/app/lotes/${lot.id}`"
                class="min-w-0 truncate text-sm font-medium text-heading hover:text-brand-600 dark:hover:text-brand-400"
              >
                {{ lot.title }}
              </RouterLink>
              <span class="shrink-0 text-xs font-semibold text-muted">{{ countOf(lot.id) }}</span>
            </div>
            <div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              <span
                class="block h-full rounded-full bg-brand-500"
                :style="{ width: `${(countOf(lot.id) / maxBids) * 100}%` }"
              />
            </div>
          </li>
        </ul>
        <EmptyState
          v-else
          icon="gavel"
          :title="t('dashboard.recent.empty')"
          :description="t('dashboard.recent.emptyDesc')"
        />
      </section>
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-2">
      <!-- ---- Encerrando primeiro ---- -->
      <section class="surface-card min-w-0 rounded-2xl border p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.closing.title') }}</h2>
          <RouterLink to="/app/lotes" class="text-xs font-medium text-brand-500 hover:text-brand-600">
            {{ t('common.viewAll') }}
          </RouterLink>
        </div>

        <ul v-if="closing.length" class="mt-4 divide-y divide-themed">
          <li v-for="lot in closing" :key="lot.id" class="flex items-center gap-3 py-3">
            <img
              :src="auImage(lot.seeds[0] ?? lot.slug, 120, 120)"
              alt=""
              loading="lazy"
              class="h-11 w-11 shrink-0 rounded-lg object-cover"
            />
            <div class="min-w-0 flex-1">
              <RouterLink
                :to="`/app/lotes/${lot.id}`"
                class="block truncate text-sm font-medium text-heading hover:text-brand-600 dark:hover:text-brand-400"
              >
                {{ lot.title }}
              </RouterLink>
              <p class="truncate text-xs text-muted">
                {{ formatCurrency(currentPrice(lot, store.bids), locale) }} ·
                {{ t('common.bidsCount', { count: countOf(lot.id) }, countOf(lot.id)) }}
              </p>
            </div>
            <Countdown :target="lot.closesAt" size="sm" class-name="shrink-0" />
          </li>
        </ul>
        <EmptyState
          v-else
          icon="timer"
          :title="t('dashboard.closing.empty')"
          :description="t('dashboard.closing.emptyDesc')"
        />
      </section>

      <!-- ---- Lances recentes ---- -->
      <section class="surface-card min-w-0 rounded-2xl border p-5">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.recent.title') }}</h2>

        <ul v-if="recentRows.length" class="mt-4 divide-y divide-themed">
          <li v-for="row in recentRows" :key="row.bid.id" class="flex items-center gap-3 py-3">
            <Avatar :src="row.bidder?.avatar" :name="row.bidder?.name" size="sm" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{{ row.bidder?.name ?? '—' }}</p>
              <p class="truncate text-xs text-muted">{{ row.lot?.title ?? '—' }}</p>
            </div>
            <div class="shrink-0 text-right">
              <p class="text-sm font-semibold text-heading">{{ formatCurrency(row.bid.amount, locale) }}</p>
              <p class="text-xs text-muted">
                <span v-if="row.bid.auto" class="mr-1 inline-flex items-center">
                  <IconBase name="zap" :size="11" />
                </span>
                {{ formatDateTime(row.bid.at, locale) }}
              </p>
            </div>
          </li>
        </ul>
        <EmptyState
          v-else
          icon="gavel"
          :title="t('dashboard.recent.empty')"
          :description="t('dashboard.recent.emptyDesc')"
        />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { auImage } from '@/data/mock'
import {
  bidCount,
  bidderById,
  bidsByDay,
  bidsToday,
  closingSoon,
  currentPrice,
  hottestLots,
  liveLots,
  lotById,
  recentBids,
  sellThroughRate,
  valueInDispute,
} from '@/data/query'
import {
  formatCurrency,
  formatCurrencyCompact,
  formatDateTime,
  formatDayMonth,
  formatNumber,
  formatPercent,
} from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import KpiCard from '@/components/au/KpiCard.vue'
import Countdown from '@/components/au/Countdown.vue'

const DAYS = 14

const { t, locale } = useI18n()
usePageTitle(() => t('dashboard.title'))

const store = useAuctionStore()

const series = computed(() => bidsByDay(store.bids, DAYS))
const closing = computed(() => closingSoon(store.lots, store.auctions, 5))
const recent = computed(() => recentBids(store.bids, 6))
const hottest = computed(() => hottestLots(liveLots(store.lots, store.auctions), store.bids, 5))

const maxBids = computed(() => Math.max(1, ...hottest.value.map((l) => bidCount(store.bids, l.id))))

const countOf = (lotId: number) => bidCount(store.bids, lotId)

// O React lia o lote e o participante dentro do `.map`; aqui a leitura fica no computed.
const recentRows = computed(() =>
  recent.value.map((bid) => ({
    bid,
    lot: lotById(store.lots, bid.lotId),
    bidder: bidderById(store.bidders, bid.bidderId),
  }))
)

const chartSeries = computed(() => [{ name: t('dashboard.chart.series'), data: series.value.map((p) => p.value) }])

const chartOptions = computed(() => ({
  xaxis: {
    categories: series.value.map((p) => formatDayMonth(p.label, locale.value)),
    labels: { rotate: 0, hideOverlappingLabels: true },
    tickAmount: 6,
  },
  yaxis: { labels: { formatter: (v: number) => String(Math.round(v)) } },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0.05 } },
}))
</script>
