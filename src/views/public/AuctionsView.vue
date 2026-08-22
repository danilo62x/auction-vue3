<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-8">
      <h1 class="text-title-sm font-bold text-heading">{{ t('auctions.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('auctions.subtitle') }}</p>
    </header>

    <div class="mb-6 flex flex-wrap items-center gap-2">
      <button
        v-for="value in FILTERS"
        :key="value"
        type="button"
        class="rounded-full px-4 py-2 text-sm font-medium transition"
        :class="
          filter === value ? 'bg-brand-500 text-white' : 'surface-card border border-themed text-body hover:text-heading'
        "
        @click="filter = value"
      >
        {{ value === 'all' ? t('auctions.filterAll') : t(`status.auction.${value}`) }}
      </button>

      <button
        v-if="category"
        type="button"
        class="ml-auto inline-flex items-center gap-2 rounded-full border border-brand-300 bg-brand-50 px-4 py-2 text-sm font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
        @click="clearCategory"
      >
        <IconBase :name="category.icon" :size="14" />
        {{ category.name }}
        <IconBase name="x" :size="14" />
      </button>
    </div>

    <div v-if="list.length" class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <AuctionCard v-for="auction in list" :key="auction.id" :auction="auction" />
    </div>
    <div v-else class="surface-card rounded-2xl border">
      <EmptyState icon="gavel" :title="t('auctions.empty')" :description="t('auctions.emptyDesc')">
        <template #action>
          <button
            type="button"
            class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="clearAll"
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
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { categoryBySlug } from '@/data/query'
import type { AuctionStatus } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AuctionCard from '@/components/au/AuctionCard.vue'

type Filter = 'all' | AuctionStatus

const FILTERS: Filter[] = ['all', 'aberto', 'agendado', 'encerrado']

const { t } = useI18n()
usePageTitle(() => t('auctions.title'))

const store = useAuctionStore()
const route = useRoute()
const router = useRouter()

const filter = ref<Filter>('all')

const categorySlug = computed(() => (route.query.categoria as string) ?? '')
const category = computed(() =>
  categorySlug.value ? categoryBySlug(store.categories, categorySlug.value) : undefined
)

const list = computed(() => {
  let out = [...store.auctions]
  if (filter.value !== 'all') out = out.filter((a) => a.status === filter.value)
  if (category.value) out = out.filter((a) => a.categoryIds.includes(category.value!.id))
  const order: Record<AuctionStatus, number> = { aberto: 0, agendado: 1, encerrado: 2 }
  return out.sort((a, b) => order[a.status] - order[b.status] || a.closesAt.localeCompare(b.closesAt))
})

function clearCategory() {
  const query = { ...route.query }
  delete query.categoria
  router.replace({ query })
}

function clearAll() {
  filter.value = 'all'
  clearCategory()
}
</script>
