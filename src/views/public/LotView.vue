<template>
  <NotFoundView v-if="!lot" />

  <div v-else class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <Breadcrumb :items="crumbs" />

    <div class="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
      <!-- ---- Conteúdo do lote ---- -->
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-3">
          <LotStatusPill :status="lot.status" />
          <RouterLink
            v-if="category"
            :to="`/leiloes?categoria=${category.slug}`"
            class="inline-flex items-center gap-1.5 rounded-full border border-themed px-3 py-1 text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
          >
            <IconBase :name="category.icon" :size="12" />
            {{ category.name }}
          </RouterLink>
          <span class="text-xs text-muted">{{ t('lot.number', { number: lot.number }) }}</span>
        </div>

        <h1 class="mt-3 text-2xl font-bold text-heading sm:text-title-sm">{{ lot.title }}</h1>

        <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="eye" :size="14" />
            {{ t('common.viewsCount', { count: lot.views }, lot.views) }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="bookmark" :size="14" />
            {{ t('common.watchersCount', { count: lot.watchers }, lot.watchers) }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="users" :size="14" />
            {{ t('common.biddersCount', { count: bidders }, bidders) }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="clock" :size="14" />
            {{ formatDateTime(lot.closesAt, locale) }}
          </span>
        </div>

        <div class="mt-6">
          <LotGallery :seeds="lot.seeds" :alt="lot.title" />
        </div>

        <section class="surface-card mt-6 rounded-2xl border p-5">
          <h2 class="flex items-center gap-2 text-base font-semibold text-heading">
            <IconBase name="file-text" :size="16" />
            {{ t('lot.description') }}
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-body">{{ lot.description }}</p>
        </section>

        <section class="surface-card mt-5 rounded-2xl border p-5">
          <h2 class="flex items-center gap-2 text-base font-semibold text-heading">
            <IconBase name="shield-check" :size="16" />
            {{ t('lot.report') }}
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-body">{{ lot.report }}</p>
        </section>

        <section class="surface-card mt-5 rounded-2xl border p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="flex items-center gap-2 text-base font-semibold text-heading">
              <IconBase name="gavel" :size="16" />
              {{ t('lot.history') }}
            </h2>
            <span class="text-xs text-muted">{{ t('common.bidsCount', { count }, count) }}</span>
          </div>
          <div class="mt-2">
            <BidHistory :lot-id="lot.id" />
          </div>
        </section>
      </div>

      <!-- ---- Caixa de lance ---- -->
      <div class="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <BidBox :lot="lot" />

        <div v-if="auction" class="surface-card mt-5 rounded-2xl border p-5">
          <p class="text-xs text-muted">{{ t('common.auction') }}</p>
          <RouterLink
            :to="`/leilao/${auction.slug}`"
            class="mt-1 block font-semibold text-heading transition hover:text-brand-600 dark:hover:text-brand-400"
          >
            {{ auction.title }}
          </RouterLink>
          <p class="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
            <IconBase name="map-pin" :size="13" />
            {{ auction.location }}
          </p>
          <p class="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
            <IconBase name="eye" :size="13" />
            {{ formatNumber(lot.views, locale) }}
          </p>
        </div>
      </div>
    </div>

    <!-- ---- Lotes parecidos ---- -->
    <section v-if="similar.length > 0" class="mt-12">
      <h2 class="text-xl font-bold text-heading">{{ t('lot.similar') }}</h2>
      <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <LotCard v-for="item in similar" :key="item.id" :lot="item" show-auction />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { auctionById, bidCount, bidderCount, categoryById, lotBySlug, similarLots } from '@/data/query'
import { formatDateTime, formatNumber } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import Breadcrumb, { type Crumb } from '@/components/ui/Breadcrumb.vue'
import BidBox from '@/components/au/BidBox.vue'
import BidHistory from '@/components/au/BidHistory.vue'
import LotCard from '@/components/au/LotCard.vue'
import LotGallery from '@/components/au/LotGallery.vue'
import LotStatusPill from '@/components/au/LotStatusPill.vue'
import NotFoundView from '@/views/app/NotFoundView.vue'

const route = useRoute()
const { t, locale } = useI18n()

const store = useAuctionStore()

const slug = computed(() => (route.params.slug as string) ?? '')
const lot = computed(() => lotBySlug(store.lots, slug.value))
usePageTitle(() => lot.value?.title ?? '')

const similar = computed(() => (lot.value ? similarLots(store.lots, lot.value, 4) : []))
const auction = computed(() => (lot.value ? auctionById(store.auctions, lot.value.auctionId) : undefined))
const category = computed(() => (lot.value ? categoryById(store.categories, lot.value.categoryId) : undefined))
const count = computed(() => (lot.value ? bidCount(store.bids, lot.value.id) : 0))
const bidders = computed(() => (lot.value ? bidderCount(store.bids, lot.value.id) : 0))

const crumbs = computed<Crumb[]>(() => [
  { label: t('nav.home'), href: '/' },
  { label: auction.value?.title ?? t('nav.auctions'), href: `/leilao/${auction.value?.slug ?? ''}` },
  { label: t('lot.number', { number: lot.value?.number ?? 0 }) },
])
</script>
