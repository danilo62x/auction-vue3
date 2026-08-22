<template>
  <NotFoundView v-if="!lot" />

  <div v-else>
    <PageHeader :title="title || lot.title" :subtitle="auction?.title" :crumbs="crumbs">
      <template #action>
        <div class="flex items-center gap-2">
          <RouterLink
            to="/app/lotes"
            class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="chevron-left" :size="16" />
            {{ t('lotEditor.backToList') }}
          </RouterLink>
          <button
            type="button"
            class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="save"
          >
            <IconBase name="check" :size="16" />
            {{ t('common.save') }}
          </button>
        </div>
      </template>
    </PageHeader>

    <div class="mb-5 flex flex-wrap items-center gap-3">
      <LotStatusPill :status="lot.status" />
      <RouterLink
        :to="`/lote/${lot.slug}`"
        class="inline-flex items-center gap-1.5 text-xs font-medium text-brand-500 hover:text-brand-600"
      >
        <IconBase name="external-link" :size="13" />
        {{ t('appNav.viewSite') }}
      </RouterLink>
    </div>

    <div class="surface-card rounded-2xl border p-5">
      <Tabs v-model="tab" :tabs="tabItems">
        <!-- Dados -->
        <div v-if="tab === 0" class="grid gap-4 sm:grid-cols-2">
          <div class="sm:col-span-2">
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.data.title') }}</label>
            <input v-model="title" :class="control" />
          </div>
          <div class="sm:col-span-2">
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.data.description') }}</label>
            <textarea v-model="description" :rows="4" :class="area" />
          </div>
          <div class="sm:col-span-2">
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.data.report') }}</label>
            <textarea v-model="report" :rows="4" :class="area" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.data.category') }}</label>
            <select v-model="categoryId" :class="control">
              <option v-for="c in store.categories" :key="c.id" :value="c.id">
                {{ c.name }}
              </option>
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.data.auction') }}</label>
            <select v-model="auctionId" :class="control">
              <option v-for="a in store.auctions" :key="a.id" :value="a.id">
                {{ a.title }}
              </option>
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.data.status') }}</label>
            <select v-model="status" :class="control">
              <option v-for="s in STATUSES" :key="s" :value="s">
                {{ t(`status.lot.${STATUS_KEY[s]}`) }}
              </option>
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.data.closesAt') }}</label>
            <input v-model="closesAt" type="datetime-local" :class="control" />
          </div>
        </div>

        <!-- Fotos -->
        <div v-else-if="tab === 1">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div class="min-w-0">
              <h3 class="text-sm font-medium text-heading">{{ t('lotEditor.photos.title') }}</h3>
              <p class="mt-0.5 text-xs text-muted">{{ t('lotEditor.photos.hint') }}</p>
            </div>
            <div class="flex items-end gap-2">
              <div>
                <label class="mb-1.5 block text-xs font-medium text-heading">{{ t('lotEditor.photos.seed') }}</label>
                <input
                  v-model="newSeed"
                  placeholder="lote-foto-nova"
                  class="h-10 w-44 rounded-lg border border-themed bg-transparent px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
                />
              </div>
              <button
                type="button"
                class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
                @click="addSeed"
              >
                <IconBase name="upload" :size="16" />
                {{ t('lotEditor.photos.add') }}
              </button>
            </div>
          </div>

          <div v-if="seeds.length" class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <figure
              v-for="(seed, i) in seeds"
              :key="`${seed}-${i}`"
              class="surface-card overflow-hidden rounded-xl border"
            >
              <img :src="auImage(seed, 480, 320)" :alt="seed" class="aspect-[3/2] w-full object-cover" />
              <figcaption class="flex items-center justify-between gap-2 p-3">
                <span class="min-w-0 truncate text-xs text-muted">{{ seed }}</span>
                <span class="flex shrink-0 items-center gap-1">
                  <span
                    v-if="i === 0"
                    class="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
                  >
                    {{ t('lotEditor.photos.cover') }}
                  </span>
                  <button
                    type="button"
                    :title="t('lotEditor.photos.remove')"
                    :aria-label="t('lotEditor.photos.remove')"
                    class="rounded-lg border border-themed p-1.5 text-muted transition hover:border-error-300 hover:text-error-500"
                    @click="removeSeed(i)"
                  >
                    <IconBase name="trash" :size="14" />
                  </button>
                </span>
              </figcaption>
            </figure>
          </div>

          <EmptyState
            v-else
            icon="image"
            :title="t('lotEditor.photos.empty')"
            :description="t('lotEditor.photos.emptyDesc')"
          />
        </div>

        <!-- Preço -->
        <div v-else-if="tab === 2" class="grid gap-5 lg:grid-cols-2">
          <div class="space-y-4">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.price.start') }}</label>
              <input
                type="number"
                :min="0"
                :step="100"
                :value="startPrice"
                :class="control"
                @input="startPrice = toNumber($event)"
              />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('lotEditor.price.increment') }}</label>
              <input
                type="number"
                :min="1"
                :step="50"
                :value="increment"
                :class="control"
                @input="increment = toNumber($event)"
              />
            </div>

            <div class="rounded-xl border border-dashed border-themed p-4">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="text-sm font-medium text-heading">{{ t('lotEditor.price.reserveOn') }}</p>
                  <p class="mt-0.5 text-xs text-muted">{{ t('lotEditor.price.reserveHint') }}</p>
                </div>
                <SwitchToggle v-model="hasReserve" size="sm" />
              </div>
              <div v-if="hasReserve" class="mt-3">
                <label class="mb-1.5 block text-xs font-medium text-heading">{{ t('lotEditor.price.reserve') }}</label>
                <input
                  type="number"
                  :min="0"
                  :step="100"
                  :value="reservePrice"
                  :class="control"
                  @input="reservePrice = toNumber($event)"
                />
              </div>
            </div>
          </div>

          <div class="surface-card rounded-xl border p-5">
            <p class="text-xs text-muted">{{ t('lotEditor.price.current') }}</p>
            <p class="mt-1 text-2xl font-bold text-heading">{{ formatCurrency(price, locale) }}</p>
            <p class="mt-1 text-xs text-muted">{{ t('lotEditor.price.currentHint') }}</p>

            <dl class="mt-5 space-y-3 text-sm">
              <div class="flex items-center justify-between gap-3 border-t border-themed pt-3">
                <dt class="text-muted">{{ t('common.bidsCount', { count: lotBidCount }, lotBidCount) }}</dt>
                <dd class="font-medium text-body">{{ formatCurrency(lot.startPrice, locale) }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3 border-t border-themed pt-3">
                <dt class="text-muted">{{ t('lotEditor.price.commission') }}</dt>
                <dd class="font-medium text-body">
                  {{ auction?.commissionPercent ?? 0 }}% · {{ formatCurrency(commission, locale) }}
                </dd>
              </div>
              <div class="flex items-center justify-between gap-3 border-t border-themed pt-3">
                <dt class="text-muted">{{ t('lotEditor.price.estimate') }}</dt>
                <dd class="font-semibold text-heading">{{ formatCurrency(price + commission, locale) }}</dd>
              </div>
            </dl>
          </div>
        </div>

        <!-- Lances -->
        <div v-else>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm font-medium text-heading">{{ t('lotEditor.bids.title') }}</h3>
            <span class="text-xs text-muted">{{ t('common.bidsCount', { count: lotBidCount }, lotBidCount) }}</span>
          </div>
          <div class="mt-2">
            <BidHistory :lot-id="lot.id" :mask="false" with-canceled cancelable @cancel="onCancelBid" />
          </div>
        </div>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { useUiStore } from '@/stores/ui'
import { auImage } from '@/data/mock'
import { auctionById, bidCount, commissionOf, currentPrice, lotById } from '@/data/query'
import { formatCurrency, fromInputDateTime, toInputDateTime } from '@/lib/format'
import type { Bid, LotStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import type { Crumb } from '@/components/ui/Breadcrumb.vue'
import Tabs from '@/components/ui/Tabs.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import BidHistory from '@/components/au/BidHistory.vue'
import LotStatusPill from '@/components/au/LotStatusPill.vue'
import NotFoundView from './NotFoundView.vue'

const STATUSES: LotStatus[] = ['aberto', 'arrematado', 'sem-lance', 'retirado']
const STATUS_KEY: Record<LotStatus, string> = {
  aberto: 'aberto',
  arrematado: 'arrematado',
  'sem-lance': 'semLance',
  retirado: 'retirado',
}

const control =
  'h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring'
const area =
  'w-full rounded-lg border border-themed bg-transparent p-3 text-sm leading-relaxed text-body outline-none focus:border-brand-300 focus-ring'

const route = useRoute()
const { t, locale } = useI18n()

const store = useAuctionStore()
const ui = useUiStore()

const lot = computed(() => lotById(store.lots, Number(route.params.id)))
usePageTitle(() => lot.value?.title ?? '')

const tab = ref(0)
const title = ref('')
const description = ref('')
const report = ref('')
const categoryId = ref(1)
const auctionId = ref(1)
const status = ref<LotStatus>('aberto')
const closesAt = ref('')
const seeds = ref<string[]>([])
const newSeed = ref('')
const startPrice = ref(0)
const increment = ref(0)
const hasReserve = ref(false)
const reservePrice = ref(0)

watch(
  () => lot.value?.id,
  () => {
    const l = lot.value
    if (!l) return
    title.value = l.title
    description.value = l.description
    report.value = l.report
    categoryId.value = l.categoryId
    auctionId.value = l.auctionId
    status.value = l.status
    closesAt.value = toInputDateTime(l.closesAt)
    seeds.value = [...l.seeds]
    startPrice.value = l.startPrice
    increment.value = l.increment
    hasReserve.value = l.reservePrice !== null
    reservePrice.value = l.reservePrice ?? 0
  },
  { immediate: true }
)

const auction = computed(() => (lot.value ? auctionById(store.auctions, lot.value.auctionId) : undefined))
const price = computed(() => (lot.value ? currentPrice(lot.value, store.bids) : 0))
const commission = computed(() => (auction.value ? commissionOf(price.value, auction.value.commissionPercent) : 0))
const lotBidCount = computed(() => (lot.value ? bidCount(store.bids, lot.value.id) : 0))

const crumbs = computed<Crumb[]>(() => [
  { label: t('appNav.lots'), href: '/app/lotes' },
  { label: t('lotEditor.title', { number: lot.value?.number ?? 0 }) },
])

const tabItems = computed(() => [
  { label: t('lotEditor.tabs.data'), icon: 'file-text' },
  { label: t('lotEditor.tabs.photos'), icon: 'image' },
  { label: t('lotEditor.tabs.price'), icon: 'dollar' },
  { label: t('lotEditor.tabs.bids'), icon: 'gavel' },
])

const toNumber = (e: Event) => Number((e.target as HTMLInputElement).value)

function save() {
  if (!lot.value) return
  store.saveLot({
    id: lot.value.id,
    title: title.value,
    description: description.value,
    report: report.value,
    categoryId: Number(categoryId.value),
    auctionId: Number(auctionId.value),
    status: status.value,
    closesAt: fromInputDateTime(closesAt.value),
    seeds: seeds.value,
    startPrice: Number(startPrice.value) || 0,
    increment: Number(increment.value) || 1,
    reservePrice: hasReserve.value ? Number(reservePrice.value) || 0 : null,
  })
  ui.notifySuccess(t('lotEditor.saved'))
}

function onCancelBid(bid: Bid) {
  if (!window.confirm(t('lotEditor.bids.confirmCancel', { value: formatCurrency(bid.amount, locale.value) }))) return
  store.cancelBid(bid.id)
  ui.notify(t('lotEditor.bids.canceled'), 'warning')
}

function addSeed() {
  const seed = newSeed.value.trim()
  if (!seed) return
  seeds.value = [...seeds.value, seed]
  newSeed.value = ''
}

function removeSeed(i: number) {
  seeds.value = seeds.value.filter((_, index) => index !== i)
}
</script>
