<template>
  <NotFoundView v-if="!auction" />

  <div v-else>
    <!-- ---- Capa ---- -->
    <section class="relative overflow-hidden border-b border-themed">
      <div class="absolute inset-0">
        <img :src="auImage(auction.coverSeed, 1600, 700)" alt="" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gray-900/80" />
      </div>
      <div class="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <RouterLink
          to="/leiloes"
          class="inline-flex items-center gap-1.5 text-sm text-white/70 transition hover:text-white"
        >
          <IconBase name="chevron-left" :size="15" />
          {{ t('nav.auctions') }}
        </RouterLink>
        <div class="mt-4 flex flex-wrap items-center gap-3">
          <AuctionStatusPill :status="auction.status" />
          <span
            v-for="category in auctionCategories"
            :key="category.id"
            class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur"
          >
            <IconBase :name="category.icon" :size="12" />
            {{ category.name }}
          </span>
        </div>
        <h1 class="mt-4 max-w-3xl text-3xl font-bold text-white sm:text-title-md">{{ auction.title }}</h1>
        <p class="mt-3 max-w-3xl text-base text-white/80">{{ auction.description }}</p>

        <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/75">
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="calendar" :size="15" />
            {{ formatDateTime(auction.opensAt, locale) }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="clock" :size="15" />
            {{ formatDateTime(auction.closesAt, locale) }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="percent" :size="15" />
            {{ t('home.hero.commission', { percent: auction.commissionPercent }) }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="map-pin" :size="15" />
            {{ auction.location }}
          </span>
          <span v-if="auction.status === 'aberto'" class="inline-flex items-center gap-1.5 text-white">
            <IconBase name="timer" :size="15" />
            <Countdown :target="auction.closesAt" size="sm" />
          </span>
          <span v-if="auction.status === 'agendado'" class="inline-flex items-center gap-1.5 text-white">
            <IconBase name="timer" :size="15" />
            <Countdown :target="auction.opensAt" size="sm" mode="opens" />
          </span>
        </div>
      </div>
    </section>

    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p
        v-if="auction.status === 'agendado'"
        class="mb-6 rounded-xl bg-warning-50 px-4 py-3 text-sm text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
      >
        {{ t('auction.scheduled') }}
      </p>
      <p
        v-if="auction.status === 'encerrado'"
        class="mb-6 rounded-xl bg-gray-100 px-4 py-3 text-sm text-body dark:bg-gray-800"
      >
        {{ t('auction.finished') }}
      </p>

      <div class="grid gap-8 lg:grid-cols-[1fr_320px]">
        <!-- ---- Lotes ---- -->
        <div class="min-w-0 lg:order-1">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-xl font-bold text-heading">{{ t('auction.lots') }}</h2>
            <div class="flex items-center gap-1 rounded-lg border border-themed p-1">
              <button
                type="button"
                :aria-label="t('common.grid')"
                class="flex h-8 w-8 items-center justify-center rounded-md transition"
                :class="ui.lotView === 'grid' ? 'bg-brand-500 text-white' : 'text-muted hover:text-heading'"
                @click="ui.setLotView('grid')"
              >
                <IconBase name="grid" :size="16" />
              </button>
              <button
                type="button"
                :aria-label="t('common.list')"
                class="flex h-8 w-8 items-center justify-center rounded-md transition"
                :class="ui.lotView === 'list' ? 'bg-brand-500 text-white' : 'text-muted hover:text-heading'"
                @click="ui.setLotView('list')"
              >
                <IconBase name="list" :size="16" />
              </button>
            </div>
          </div>

          <div class="mt-4">
            <FilterBar v-model:search="search" :search-placeholder="t('lotsAdmin.searchPlaceholder')">
              <FilterSelect v-model:value="categoryId" :label="t('common.category')">
                <option value="">{{ t('common.all') }}</option>
                <option v-for="category in auctionCategories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </FilterSelect>
              <FilterSelect v-model:value="sort" :label="t('common.sortBy')">
                <option v-for="option in SORTS" :key="option.value" :value="option.value">{{ t(option.key) }}</option>
              </FilterSelect>
            </FilterBar>
          </div>

          <template v-if="visible.length">
            <div v-if="ui.lotView === 'grid'" class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <LotCard v-for="lot in visible" :key="lot.id" :lot="lot" />
            </div>
            <div v-else class="flex flex-col gap-3">
              <LotCard v-for="lot in visible" :key="lot.id" :lot="lot" view="list" />
            </div>
          </template>
          <div v-else class="surface-card rounded-2xl border">
            <EmptyState icon="package" :title="t('auction.empty')" :description="t('auction.emptyDesc')">
              <template #action>
                <button
                  type="button"
                  class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
                  @click="clearFilters"
                >
                  {{ t('common.clearFilters') }}
                </button>
              </template>
            </EmptyState>
          </div>
        </div>

        <!-- ---- Edital e condições ---- -->
        <aside class="min-w-0 space-y-6 lg:order-2">
          <section class="surface-card rounded-2xl border p-5">
            <h2 class="flex items-center gap-2 text-base font-semibold text-heading">
              <IconBase name="user" :size="16" />
              {{ t('auctions.auctioneer') }}
            </h2>
            <div class="mt-4 flex items-center gap-3">
              <Avatar :src="auctioneer?.avatar" :name="auctioneer?.name" size="md" />
              <div class="min-w-0">
                <p class="truncate font-medium text-heading">{{ auctioneer?.name ?? '—' }}</p>
                <p class="truncate text-xs text-muted">
                  {{ t('auction.registration', { code: auctioneer?.registration ?? '—' }) }}
                </p>
              </div>
            </div>
            <p class="mt-3 inline-flex items-center gap-1.5 text-sm text-muted">
              <IconBase name="phone" :size="14" />
              {{ auctioneer?.phone ?? '—' }}
            </p>
          </section>

          <section class="surface-card rounded-2xl border p-5">
            <h2 class="flex items-center gap-2 text-base font-semibold text-heading">
              <IconBase name="file-text" :size="16" />
              {{ t('auction.notice') }}
            </h2>
            <ul class="mt-4 space-y-3 text-sm text-muted">
              <li v-for="(paragraph, i) in auction.notice" :key="i" class="flex gap-2">
                <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                <span class="min-w-0">{{ paragraph }}</span>
              </li>
            </ul>
          </section>

          <section class="surface-card rounded-2xl border p-5">
            <h2 class="flex items-center gap-2 text-base font-semibold text-heading">
              <IconBase name="credit-card" :size="16" />
              {{ t('auction.payment') }}
            </h2>
            <ul class="mt-4 space-y-3 text-sm text-muted">
              <li v-for="(term, i) in auction.paymentTerms" :key="i" class="flex gap-2">
                <IconBase name="check" :size="15" class-name="mt-0.5 text-success-500" />
                <span class="min-w-0">{{ term }}</span>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { useUiStore } from '@/stores/ui'
import { auImage } from '@/data/mock'
import {
  auctionBySlug,
  auctioneerById,
  categoryById,
  lotsOfAuction,
  searchLots,
  sortLots,
  type LotSort,
} from '@/data/query'
import { formatDateTime } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Avatar from '@/components/ui/Avatar.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import Countdown from '@/components/au/Countdown.vue'
import LotCard from '@/components/au/LotCard.vue'
import AuctionStatusPill from '@/components/au/AuctionStatusPill.vue'
import NotFoundView from '@/views/app/NotFoundView.vue'

/** `value` é a chave do seletor; `SORT_VALUE` traduz para o tipo `LotSort`. */
const SORTS: { value: string; key: string }[] = [
  { value: 'closing', key: 'auction.sort.closing' },
  { value: 'number', key: 'auction.sort.number' },
  { value: 'priceAsc', key: 'auction.sort.priceAsc' },
  { value: 'priceDesc', key: 'auction.sort.priceDesc' },
  { value: 'bids', key: 'auction.sort.bids' },
]

const SORT_VALUE: Record<string, LotSort> = {
  closing: 'closing',
  number: 'number',
  priceAsc: 'price-asc',
  priceDesc: 'price-desc',
  bids: 'bids',
}

const route = useRoute()
const { t, locale } = useI18n()

const store = useAuctionStore()
const ui = useUiStore()

const slug = computed(() => (route.params.slug as string) ?? '')
const auction = computed(() => auctionBySlug(store.auctions, slug.value))
usePageTitle(() => auction.value?.title ?? '')

const search = ref('')
const categoryId = ref('')
const sort = ref('closing')

const visible = computed(() => {
  if (!auction.value) return []
  let list = lotsOfAuction(store.lots, auction.value.id)
  if (categoryId.value) list = list.filter((l) => String(l.categoryId) === categoryId.value)
  list = searchLots(list, search.value)
  return sortLots(list, store.bids, SORT_VALUE[sort.value] ?? 'closing')
})

const auctioneer = computed(() =>
  auction.value ? auctioneerById(store.auctioneers, auction.value.auctioneerId) : undefined
)

const auctionCategories = computed(() =>
  (auction.value?.categoryIds ?? [])
    .map((id) => categoryById(store.categories, id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
)

function clearFilters() {
  search.value = ''
  categoryId.value = ''
}
</script>
