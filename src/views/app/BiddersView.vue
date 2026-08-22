<template>
  <div>
    <PageHeader :title="t('bidders.title')" :subtitle="t('bidders.subtitle')" />

    <FilterBar v-model:search="search" :search-placeholder="t('bidders.searchPlaceholder')">
      <FilterSelect v-model:value="auctionId" :label="t('bidders.filterAuction')">
        <option value="">{{ t('common.all') }}</option>
        <option v-for="a in store.auctions" :key="a.id" :value="a.id">
          {{ a.title }}
        </option>
      </FilterSelect>
      <label class="flex items-center gap-2 text-sm text-muted">
        <span class="whitespace-nowrap">{{ t('bidders.onlyBlocked') }}</span>
        <SwitchToggle v-model="onlyBlocked" size="sm" />
      </label>
    </FilterBar>

    <div v-if="rows.length" class="surface-card overflow-hidden rounded-2xl border">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[56rem] text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-xs uppercase tracking-wider text-muted">
              <th class="px-5 py-3 font-medium">{{ t('bidders.columns.bidder') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('bidders.columns.document') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('bidders.columns.joined') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('bidders.columns.limit') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('bidders.columns.auctions') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('bidders.columns.status') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="bidder in rows" :key="bidder.id" class="border-b border-themed last:border-0">
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <Avatar :src="bidder.avatar" :name="bidder.name" size="sm" />
                  <div class="min-w-0 max-w-[16rem]">
                    <p class="truncate font-medium text-heading">{{ bidder.name }}</p>
                    <p class="truncate text-xs text-muted">{{ bidder.email }}</p>
                  </div>
                </div>
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-muted">{{ bidder.document }}</td>
              <td class="whitespace-nowrap px-5 py-3 text-muted">{{ formatDate(bidder.joinedAt, locale) }}</td>
              <td class="whitespace-nowrap px-5 py-3 text-right text-body">
                {{ bidder.limit === null ? t('bidders.noLimit') : formatCurrency(bidder.limit, locale) }}
              </td>
              <td class="px-5 py-3">
                <span class="inline-flex items-center gap-1.5 text-xs text-muted">
                  <IconBase name="gavel" :size="13" />
                  <span class="font-medium text-body">{{ bidder.auctionIds.length }}</span>
                </span>
              </td>
              <td class="px-5 py-3">
                <Badge v-if="bidder.blocked" color="error" dot>
                  {{ t('bidders.blocked') }}
                </Badge>
                <Badge v-else color="success" dot>
                  {{ t('bidders.active') }}
                </Badge>
              </td>
              <td class="px-5 py-3">
                <div class="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    :title="t('bidders.enrollTitle')"
                    :aria-label="t('bidders.enrollTitle')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:text-brand-600"
                    @click="openEnrollment(bidder)"
                  >
                    <IconBase name="user-check" :size="15" />
                  </button>
                  <button
                    type="button"
                    :title="bidder.blocked ? t('bidders.unblock') : t('bidders.block')"
                    :aria-label="bidder.blocked ? t('bidders.unblock') : t('bidders.block')"
                    :class="[
                      'rounded-lg border border-themed p-2 transition',
                      bidder.blocked ? 'text-error-500' : 'text-muted hover:text-error-500',
                    ]"
                    @click="onToggleBlock(bidder)"
                  >
                    <IconBase name="ban" :size="15" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="surface-card rounded-2xl border">
      <EmptyState icon="users" :title="t('bidders.empty')" :description="t('bidders.emptyDesc')">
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

    <ModalBase
      :open="current !== null"
      :title="current?.name"
      :subtitle="t('bidders.enrollHint')"
      size="lg"
      @close="editing = null"
    >
      <div v-if="current" class="space-y-5">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('bidders.limitLabel') }}</label>
          <input
            v-model="limitValue"
            type="number"
            :min="0"
            :step="1000"
            :placeholder="t('bidders.noLimit')"
            class="h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          />
        </div>

        <div>
          <p class="mb-2 text-sm font-medium text-heading">{{ t('bidders.enrollTitle') }}</p>
          <ul class="divide-y divide-themed">
            <li
              v-for="auction in store.auctions"
              :key="auction.id"
              class="flex items-center justify-between gap-3 py-3"
            >
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-heading">{{ auction.title }}</p>
                <p class="truncate text-xs text-muted">
                  {{ t(`status.auction.${auction.status}`) }} · {{ formatDate(auction.closesAt, locale) }}
                </p>
              </div>
              <SwitchToggle
                :model-value="isEnrolled(auction.id)"
                size="sm"
                @update:model-value="onToggleEnrollment(auction.id)"
              />
            </li>
          </ul>
        </div>
      </div>

      <template #footer="{ close }">
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="close()"
        >
          {{ t('common.close') }}
        </button>
        <button
          type="button"
          class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="saveLimit"
        >
          {{ t('common.save') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuctionStore } from '@/stores/auction'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Bidder } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('bidders.title'))

const store = useAuctionStore()
const ui = useUiStore()

const search = ref('')
const auctionId = ref('')
const onlyBlocked = ref(false)
const editing = ref<Bidder | null>(null)
const limitValue = ref('')

const rows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return store.bidders.filter((b) => {
    if (onlyBlocked.value && !b.blocked) return false
    if (auctionId.value && !b.auctionIds.includes(Number(auctionId.value))) return false
    if (!q) return true
    return b.name.toLowerCase().includes(q) || b.document.toLowerCase().includes(q)
  })
})

const current = computed<Bidder | null>(() =>
  editing.value ? (store.bidders.find((b) => b.id === editing.value!.id) ?? editing.value) : null
)

function openEnrollment(bidder: Bidder) {
  editing.value = bidder
  limitValue.value = bidder.limit === null ? '' : String(bidder.limit)
}

function saveLimit() {
  if (!editing.value) return
  const raw = limitValue.value.trim()
  store.saveBidder({ id: editing.value.id, limit: raw === '' ? null : Number(raw) })
  ui.notifySuccess(t('bidders.limitSaved'))
  editing.value = null
}

function onToggleBlock(bidder: Bidder) {
  store.toggleBlocked(bidder.id)
  if (bidder.blocked) ui.notifySuccess(t('bidders.unblockedToast'))
  else ui.notify(t('bidders.blockedToast'), 'warning')
}

function isEnrolled(id: number) {
  return current.value?.auctionIds.includes(id) ?? false
}

function onToggleEnrollment(id: number) {
  if (!current.value) return
  store.toggleEnrollment(current.value.id, id)
  ui.notifySuccess(t('bidders.enrollUpdated'))
}

function clearFilters() {
  search.value = ''
  auctionId.value = ''
  onlyBlocked.value = false
}
</script>
