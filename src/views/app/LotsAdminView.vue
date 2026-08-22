<template>
  <div>
    <PageHeader :title="t('lotsAdmin.title')" :subtitle="t('lotsAdmin.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="createLot"
        >
          <IconBase name="plus" :size="18" />
          {{ t('lotsAdmin.new') }}
        </button>
      </template>
    </PageHeader>

    <FilterBar v-model:search="search" :search-placeholder="t('lotsAdmin.searchPlaceholder')">
      <FilterSelect v-model:value="auctionId" :label="t('common.auction')">
        <option value="">{{ t('common.all') }}</option>
        <option v-for="a in store.auctions" :key="a.id" :value="a.id">
          {{ a.title }}
        </option>
      </FilterSelect>
      <FilterSelect v-model:value="categoryId" :label="t('common.category')">
        <option value="">{{ t('common.all') }}</option>
        <option v-for="c in store.categories" :key="c.id" :value="c.id">
          {{ c.name }}
        </option>
      </FilterSelect>
      <FilterSelect v-model:value="status" :label="t('common.status')">
        <option value="">{{ t('common.all') }}</option>
        <option v-for="s in STATUSES" :key="s" :value="s">
          {{ t(`status.lot.${STATUS_KEY[s]}`) }}
        </option>
      </FilterSelect>
    </FilterBar>

    <div v-if="rows.length" class="surface-card overflow-hidden rounded-2xl border">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[64rem] text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-xs uppercase tracking-wider text-muted">
              <th class="px-5 py-3 font-medium">{{ t('lotsAdmin.columns.lot') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('lotsAdmin.columns.auction') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('lotsAdmin.columns.start') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('lotsAdmin.columns.increment') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('lotsAdmin.columns.reserve') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('lotsAdmin.columns.current') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('lotsAdmin.columns.bids') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('lotsAdmin.columns.closes') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('lotsAdmin.columns.status') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="lot in rows" :key="lot.id" class="border-b border-themed last:border-0">
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <img
                    :src="auImage(lot.seeds[0] ?? lot.slug, 96, 96)"
                    alt=""
                    loading="lazy"
                    class="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div class="min-w-0 max-w-[18rem]">
                    <RouterLink
                      :to="`/app/lotes/${lot.id}`"
                      class="block truncate font-medium text-heading hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      {{ lot.number }}. {{ lot.title }}
                    </RouterLink>
                    <span class="block truncate text-xs text-muted">{{ categoryOf(lot)?.name ?? '—' }}</span>
                  </div>
                </div>
              </td>
              <td class="max-w-[14rem] truncate px-5 py-3 text-muted">{{ auctionOf(lot)?.title ?? '—' }}</td>
              <td class="whitespace-nowrap px-5 py-3 text-right text-muted">
                {{ formatCurrency(lot.startPrice, locale) }}
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-right text-muted">
                {{ formatCurrency(lot.increment, locale) }}
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-right text-muted">
                {{ lot.reservePrice === null ? '—' : formatCurrency(lot.reservePrice, locale) }}
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-right font-semibold text-heading">
                {{ formatCurrency(currentPrice(lot, store.bids), locale) }}
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-right text-body">{{ bidCount(store.bids, lot.id) }}</td>
              <td class="whitespace-nowrap px-5 py-3 text-muted">
                <Countdown v-if="isLive(lot)" :target="lot.closesAt" size="sm" />
                <template v-else>{{ formatDateTime(lot.closesAt, locale) }}</template>
              </td>
              <td class="px-5 py-3">
                <LotStatusPill :status="lot.status" />
              </td>
              <td class="px-5 py-3">
                <div class="flex items-center justify-end gap-1">
                  <button
                    v-if="isLive(lot)"
                    type="button"
                    :title="t('lotsAdmin.closeNow')"
                    :aria-label="t('lotsAdmin.closeNow')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:text-warning-600"
                    @click="close(lot)"
                  >
                    <IconBase name="flag" :size="15" />
                  </button>
                  <RouterLink
                    :to="`/app/lotes/${lot.id}`"
                    :title="t('common.edit')"
                    :aria-label="t('common.edit')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:text-brand-600"
                  >
                    <IconBase name="edit" :size="15" />
                  </RouterLink>
                  <button
                    type="button"
                    :title="t('common.remove')"
                    :aria-label="t('common.remove')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:border-error-300 hover:text-error-500"
                    @click="remove(lot)"
                  >
                    <IconBase name="trash" :size="15" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="surface-card rounded-2xl border">
      <EmptyState icon="package" :title="t('lotsAdmin.empty')" :description="t('lotsAdmin.emptyDesc')">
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
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { useUiStore } from '@/stores/ui'
import { auImage } from '@/data/mock'
import { auctionById, bidCount, categoryById, currentPrice, searchLots } from '@/data/query'
import { formatCurrency, formatDateTime } from '@/lib/format'
import type { Lot, LotStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Countdown from '@/components/au/Countdown.vue'
import LotStatusPill from '@/components/au/LotStatusPill.vue'

const STATUSES: LotStatus[] = ['aberto', 'arrematado', 'sem-lance', 'retirado']
const STATUS_KEY: Record<LotStatus, string> = {
  aberto: 'aberto',
  arrematado: 'arrematado',
  'sem-lance': 'semLance',
  retirado: 'retirado',
}

const { t, locale } = useI18n()
usePageTitle(() => t('lotsAdmin.title'))
const router = useRouter()

const store = useAuctionStore()
const ui = useUiStore()

const search = ref('')
const auctionId = ref('')
const categoryId = ref('')
const status = ref('')

const rows = computed(() => {
  let list = [...store.lots]
  if (auctionId.value) list = list.filter((l) => String(l.auctionId) === auctionId.value)
  if (categoryId.value) list = list.filter((l) => String(l.categoryId) === categoryId.value)
  if (status.value) list = list.filter((l) => l.status === status.value)
  list = searchLots(list, search.value)
  return list.sort((a, b) => a.auctionId - b.auctionId || a.number - b.number)
})

const auctionOf = (lot: Lot) => auctionById(store.auctions, lot.auctionId)
const categoryOf = (lot: Lot) => categoryById(store.categories, lot.categoryId)
const isLive = (lot: Lot) => lot.status === 'aberto' && auctionOf(lot)?.status === 'aberto'

function createLot() {
  const target = auctionId.value ? Number(auctionId.value) : store.auctions[0]?.id
  const lot = store.saveLot({ auctionId: target, title: t('lotsAdmin.new') })
  ui.notifySuccess(t('lotsAdmin.created'))
  router.push(`/app/lotes/${lot.id}`)
}

function remove(lot: Lot) {
  if (!window.confirm(t('lotsAdmin.confirmRemove', { title: lot.title }))) return
  store.removeLot(lot.id)
  ui.notify(t('lotsAdmin.removed'), 'warning')
}

function close(lot: Lot) {
  store.closeLot(lot.id)
  ui.notifySuccess(t('lotsAdmin.closed'))
}

function clearFilters() {
  search.value = ''
  auctionId.value = ''
  categoryId.value = ''
  status.value = ''
}
</script>
