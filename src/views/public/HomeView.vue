<template>
  <div>
    <!-- ---- Pregão em destaque ---- -->
    <section v-if="featured" class="relative overflow-hidden border-b border-themed">
      <div class="absolute inset-0">
        <img :src="auImage(featured.coverSeed, 1600, 900)" alt="" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gray-900/80 backdrop-blur-sm" />
      </div>

      <div class="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div class="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
          <div class="min-w-0">
            <p
              class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur"
            >
              <IconBase name="gavel" :size="13" />
              {{ t('home.hero.eyebrow') }}
            </p>
            <h1 class="mt-5 text-3xl font-bold text-white sm:text-title-md lg:text-title-lg">{{ featured.title }}</h1>
            <p class="mt-4 max-w-2xl text-base text-white/80">{{ featured.description }}</p>

            <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/70">
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="package" :size="15" />
                {{ t('home.hero.openLots', { count: featuredLots.length }, featuredLots.length) }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="percent" :size="15" />
                {{ t('home.hero.commission', { percent: featured.commissionPercent }) }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="map-pin" :size="15" />
                {{ featured.location }}
              </span>
            </div>

            <div class="mt-7 flex flex-wrap items-center gap-3">
              <RouterLink
                :to="`/leilao/${featured.slug}`"
                class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="gavel" :size="16" />
                {{ t('home.hero.cta') }}
              </RouterLink>
              <RouterLink
                to="/como-funciona"
                class="inline-flex h-11 items-center gap-2 rounded-lg border border-white/30 px-5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                {{ t('home.hero.secondary') }}
              </RouterLink>
            </div>
          </div>

          <div class="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur">
            <p class="text-xs uppercase tracking-wider text-white/60">{{ t('countdown.endsIn') }}</p>
            <div class="mt-2 text-white">
              <Countdown :target="featured.closesAt" size="lg" />
            </div>
            <dl class="mt-6 space-y-3 text-sm">
              <div class="flex items-center justify-between gap-3 border-t border-white/15 pt-3">
                <dt class="text-white/60">{{ t('auctions.opensAt') }}</dt>
                <dd class="font-medium text-white">{{ formatDate(featured.opensAt, locale) }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3 border-t border-white/15 pt-3">
                <dt class="text-white/60">{{ t('auctions.closesAt') }}</dt>
                <dd class="font-medium text-white">{{ formatDate(featured.closesAt, locale) }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3 border-t border-white/15 pt-3">
                <dt class="text-white/60">{{ t('auctions.auctioneer') }}</dt>
                <dd class="truncate font-medium text-white">{{ auctioneer?.name ?? '—' }}</dd>
              </div>
            </dl>
            <p class="mt-4 text-xs text-white/60">
              {{ t('home.hero.byAuctioneer', { name: auctioneer?.name ?? '—' }) }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ---- Encerrando primeiro ---- -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div class="min-w-0">
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.closing.title') }}</h2>
          <p class="mt-1 text-sm text-muted">{{ t('home.closing.subtitle') }}</p>
        </div>
        <RouterLink
          to="/leiloes"
          class="inline-flex items-center gap-1 text-sm font-medium text-brand-500 hover:text-brand-600"
        >
          {{ t('common.viewAll') }}
          <IconBase name="arrow-right" :size="15" />
        </RouterLink>
      </div>

      <div v-if="closing.length" class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <LotCard v-for="lot in closing" :key="lot.id" :lot="lot" show-auction />
      </div>
      <div v-else class="surface-card mt-6 rounded-2xl border">
        <EmptyState icon="timer" :title="t('home.closing.empty')" :description="t('home.closing.emptyDesc')" />
      </div>
    </section>

    <!-- ---- Categorias ---- -->
    <section class="border-y border-themed bg-gray-50 py-14 dark:bg-gray-900/40">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 class="text-title-sm font-bold text-heading">{{ t('home.categories.title') }}</h2>
        <p class="mt-1 text-sm text-muted">{{ t('home.categories.subtitle') }}</p>
        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CategoryCard
            v-for="category in store.categories"
            :key="category.id"
            :category="category"
            :count="lotsOfCategory(store.lots, category.id).length"
          />
        </div>
      </div>
    </section>

    <!-- ---- Como funciona ---- -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div class="min-w-0">
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.how.title') }}</h2>
          <p class="mt-1 text-sm text-muted">{{ t('home.how.subtitle') }}</p>
          <RouterLink
            to="/como-funciona"
            class="mt-5 inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {{ t('home.how.cta') }}
            <IconBase name="arrow-right" :size="15" />
          </RouterLink>
        </div>

        <ol class="grid gap-4 sm:grid-cols-3">
          <li v-for="(key, i) in STEP_KEYS" :key="key" class="surface-card rounded-2xl border p-5">
            <span
              class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"
            >
              <IconBase :name="STEP_ICONS[i]" :size="20" />
            </span>
            <h3 class="mt-4 font-semibold text-heading">{{ t(`howItWorks.steps.${key}.title`) }}</h3>
            <p class="mt-1.5 text-sm text-muted">{{ t(`howItWorks.steps.${key}.text`) }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- ---- Últimos arremates ---- -->
    <section class="border-t border-themed bg-gray-50 py-14 dark:bg-gray-900/40">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 class="text-title-sm font-bold text-heading">{{ t('home.awards.title') }}</h2>
        <p class="mt-1 text-sm text-muted">{{ t('home.awards.subtitle') }}</p>

        <div v-if="recentAwards.length" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <RouterLink
            v-for="row in recentAwards"
            :key="row.lot.id"
            :to="`/lote/${row.lot.slug}`"
            class="surface-card group flex gap-4 rounded-2xl border p-4 transition hover:shadow-theme-md"
          >
            <img
              :src="auImage(row.lot.seeds[0] ?? row.lot.slug, 160, 160)"
              :alt="row.lot.title"
              loading="lazy"
              class="h-16 w-16 shrink-0 rounded-xl object-cover"
            />
            <div class="min-w-0 flex-1">
              <h3
                class="line-clamp-2 text-sm font-semibold text-heading transition group-hover:text-brand-600 dark:group-hover:text-brand-400"
              >
                {{ row.lot.title }}
              </h3>
              <p class="mt-1 truncate text-sm font-bold text-brand-600 dark:text-brand-400">
                {{ formatCurrency(row.total, locale) }}
              </p>
              <p class="truncate text-xs text-muted">
                {{
                  t(
                    'common.bidsCount',
                    { count: bidderCount(store.bids, row.lot.id) },
                    bidderCount(store.bids, row.lot.id)
                  )
                }}
                · {{ formatDate(row.award.at, locale) }}
              </p>
            </div>
          </RouterLink>
        </div>
        <div v-else class="surface-card mt-6 rounded-2xl border">
          <EmptyState icon="award" :title="t('home.awards.empty')" />
        </div>

        <!-- ---- Números ---- -->
        <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="stat in stats" :key="stat.label" class="surface-card flex items-center gap-4 rounded-2xl border p-5">
            <span
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"
            >
              <IconBase :name="stat.icon" :size="20" />
            </span>
            <div class="min-w-0">
              <p class="truncate text-xl font-bold text-heading">{{ stat.value }}</p>
              <p class="truncate text-xs text-muted">{{ stat.label }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { auImage } from '@/data/mock'
import {
  auctioneerById,
  bidderCount,
  closingSoon,
  featuredAuction,
  latestAwards,
  lotsOfAuction,
  lotsOfCategory,
  sellThroughRate,
  valueInDispute,
} from '@/data/query'
import { formatCurrency, formatCurrencyCompact, formatDate, formatNumber, formatPercent } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Countdown from '@/components/au/Countdown.vue'
import LotCard from '@/components/au/LotCard.vue'
import CategoryCard from '@/components/au/CategoryCard.vue'

const STEP_KEYS = ['s1', 's3', 's4'] as const
const STEP_ICONS = ['user-check', 'gavel', 'timer']

const { t, locale } = useI18n()
usePageTitle()

const store = useAuctionStore()

const featured = computed(() => featuredAuction(store.auctions))
const featuredLots = computed(() =>
  featured.value ? lotsOfAuction(store.lots, featured.value.id).filter((l) => l.status === 'aberto') : []
)
const closing = computed(() => closingSoon(store.lots, store.auctions, 8))
const recentAwards = computed(() => latestAwards(store.awards, store.lots, store.auctions, store.bidders, 4))
const auctioneer = computed(() =>
  featured.value ? auctioneerById(store.auctioneers, featured.value.auctioneerId) : undefined
)

const stats = computed(() => [
  { icon: 'package', label: t('home.stats.lots'), value: formatNumber(store.lots.length, locale.value) },
  { icon: 'users', label: t('home.stats.bidders'), value: formatNumber(store.bidders.length, locale.value) },
  { icon: 'trending-up', label: t('home.stats.sold'), value: formatPercent(sellThroughRate(store.lots), locale.value) },
  {
    icon: 'dollar',
    label: t('home.stats.volume'),
    value: formatCurrencyCompact(valueInDispute(store.lots, store.auctions, store.bids), locale.value),
  },
])
</script>
