<template>
  <div>
    <PageHeader :title="t('awards.title')" :subtitle="t('awards.subtitle')" />

    <div class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('awards.kpi.sold')" :value="formatNumber(all.length, locale)" icon="award" accent="brand" />
      <KpiCard
        :title="t('awards.kpi.revenue')"
        :value="formatCurrencyCompact(revenue, locale)"
        icon="dollar"
        accent="success"
      />
      <KpiCard
        :title="t('awards.kpi.commission')"
        :value="formatCurrencyCompact(commission, locale)"
        icon="percent"
        accent="info"
      />
      <KpiCard
        :title="t('awards.kpi.pending')"
        :value="formatCurrencyCompact(pending, locale)"
        icon="wallet"
        accent="warning"
      />
    </div>

    <FilterBar v-model:search="search" :search-placeholder="t('common.search')">
      <FilterSelect v-model:value="payment" :label="t('awards.filterPayment')">
        <option value="">{{ t('common.all') }}</option>
        <option v-for="p in PAYMENTS" :key="p" :value="p">
          {{ t(`status.payment.${p}`) }}
        </option>
      </FilterSelect>
    </FilterBar>

    <div v-if="rows.length" class="surface-card overflow-hidden rounded-2xl border">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[58rem] text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-xs uppercase tracking-wider text-muted">
              <th class="px-5 py-3 font-medium">{{ t('awards.columns.lot') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('awards.columns.buyer') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('awards.columns.amount') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('awards.columns.commission') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('awards.columns.total') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('awards.columns.date') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('awards.columns.payment') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.lot.id" class="border-b border-themed last:border-0">
              <td class="max-w-[20rem] px-5 py-3">
                <RouterLink
                  :to="`/app/lotes/${row.lot.id}`"
                  class="block truncate font-medium text-heading hover:text-brand-600 dark:hover:text-brand-400"
                >
                  {{ row.lot.title }}
                </RouterLink>
                <span class="block truncate text-xs text-muted">{{ row.auction.title }}</span>
              </td>
              <td class="px-5 py-3">
                <div class="flex items-center gap-2">
                  <Avatar :src="row.bidder?.avatar" :name="row.bidder?.name" size="xs" />
                  <span class="min-w-0 max-w-[11rem] truncate text-body">{{ row.bidder?.name ?? '—' }}</span>
                </div>
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-right text-body">
                {{ formatCurrency(row.award.amount, locale) }}
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-right text-muted">
                {{ formatCurrency(row.award.commission, locale) }}
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-right font-semibold text-heading">
                {{ formatCurrency(row.total, locale) }}
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-muted">
                {{ formatDate(row.award.at, locale) }}
                <span v-if="row.award.paidAt" class="block text-xs">
                  {{ t('awards.paidAt', { date: formatDate(row.award.paidAt, locale) }) }}
                </span>
              </td>
              <td class="px-5 py-3">
                <PaymentPill :status="row.award.payment" />
              </td>
              <td class="px-5 py-3">
                <div class="flex items-center justify-end gap-1">
                  <button
                    v-if="row.award.payment !== 'pago'"
                    type="button"
                    :title="t('awards.markPaid')"
                    :aria-label="t('awards.markPaid')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:text-success-600"
                    @click="updatePayment(row.lot.id, 'pago')"
                  >
                    <IconBase name="check-circle" :size="15" />
                  </button>
                  <button
                    v-if="row.award.payment !== 'atrasado'"
                    type="button"
                    :title="t('awards.markLate')"
                    :aria-label="t('awards.markLate')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:text-error-500"
                    @click="updatePayment(row.lot.id, 'atrasado')"
                  >
                    <IconBase name="alert-triangle" :size="15" />
                  </button>
                  <button
                    v-if="row.award.payment !== 'pendente'"
                    type="button"
                    :title="t('awards.markPending')"
                    :aria-label="t('awards.markPending')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:text-warning-600"
                    @click="updatePayment(row.lot.id, 'pendente')"
                  >
                    <IconBase name="clock" :size="15" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="surface-card rounded-2xl border">
      <EmptyState icon="award" :title="t('awards.empty')" :description="t('awards.emptyDesc')">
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
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { useUiStore } from '@/stores/ui'
import { awardRows } from '@/data/query'
import { formatCurrency, formatCurrencyCompact, formatDate, formatNumber } from '@/lib/format'
import type { PaymentStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import KpiCard from '@/components/au/KpiCard.vue'
import PaymentPill from '@/components/au/PaymentPill.vue'

const PAYMENTS: PaymentStatus[] = ['pendente', 'pago', 'atrasado']

const { t, locale } = useI18n()
usePageTitle(() => t('awards.title'))

const store = useAuctionStore()
const ui = useUiStore()

const search = ref('')
const payment = ref('')

const all = computed(() => awardRows(store.awards, store.lots, store.auctions, store.bidders))

const rows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return all.value.filter((row) => {
    if (payment.value && row.award.payment !== payment.value) return false
    if (!q) return true
    return row.lot.title.toLowerCase().includes(q) || (row.bidder?.name.toLowerCase().includes(q) ?? false)
  })
})

const revenue = computed(() => all.value.reduce((sum, r) => sum + r.award.amount, 0))
const commission = computed(() => all.value.reduce((sum, r) => sum + r.award.commission, 0))
const pending = computed(() =>
  all.value.filter((r) => r.award.payment !== 'pago').reduce((sum, r) => sum + r.total, 0)
)

function updatePayment(lotId: number, status: PaymentStatus) {
  store.setPayment(lotId, status)
  ui.notifySuccess(t('awards.updated'))
}

function clearFilters() {
  search.value = ''
  payment.value = ''
}
</script>
