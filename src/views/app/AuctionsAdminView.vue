<template>
  <div>
    <PageHeader :title="t('auctionsAdmin.title')" :subtitle="t('auctionsAdmin.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="18" />
          {{ t('auctionsAdmin.new') }}
        </button>
      </template>
    </PageHeader>

    <div v-if="rows.length" class="surface-card overflow-hidden rounded-2xl border">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[52rem] text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-xs uppercase tracking-wider text-muted">
              <th class="px-5 py-3 font-medium">{{ t('auctionsAdmin.columns.auction') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('auctionsAdmin.columns.period') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('auctionsAdmin.columns.lots') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('auctionsAdmin.columns.commission') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('auctionsAdmin.columns.auctioneer') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('auctionsAdmin.columns.status') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="auction in rows" :key="auction.id" class="border-b border-themed last:border-0">
              <td class="max-w-[22rem] px-5 py-3">
                <RouterLink
                  :to="`/leilao/${auction.slug}`"
                  class="block truncate font-medium text-heading hover:text-brand-600 dark:hover:text-brand-400"
                >
                  {{ auction.title }}
                </RouterLink>
                <span class="block truncate text-xs text-muted">{{ auction.location }}</span>
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-muted">
                {{ formatDate(auction.opensAt, locale) }} — {{ formatDate(auction.closesAt, locale) }}
              </td>
              <td class="whitespace-nowrap px-5 py-3">
                <span class="font-medium text-body">{{ lotsOfAuction(store.lots, auction.id).length }}</span>
                <span class="ml-2 text-xs text-muted">
                  {{ formatCurrencyCompact(auctionVolume(store.lots, store.bids, auction.id), locale) }}
                </span>
              </td>
              <td class="whitespace-nowrap px-5 py-3 text-body">{{ auction.commissionPercent }}%</td>
              <td class="max-w-[12rem] truncate px-5 py-3 text-body">
                {{ auctioneerById(store.auctioneers, auction.auctioneerId)?.name ?? '—' }}
              </td>
              <td class="px-5 py-3">
                <AuctionStatusPill :status="auction.status" />
              </td>
              <td class="px-5 py-3">
                <div class="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    :title="t('common.edit')"
                    :aria-label="t('common.edit')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:text-brand-600"
                    @click="openEdit(auction)"
                  >
                    <IconBase name="edit" :size="15" />
                  </button>
                  <button
                    type="button"
                    :title="t('common.remove')"
                    :aria-label="t('common.remove')"
                    class="rounded-lg border border-themed p-2 text-muted transition hover:border-error-300 hover:text-error-500"
                    @click="remove(auction)"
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
      <EmptyState icon="gavel" :title="t('auctionsAdmin.empty')" :description="t('auctionsAdmin.emptyDesc')">
        <template #action>
          <button
            type="button"
            class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="openNew"
          >
            {{ t('auctionsAdmin.new') }}
          </button>
        </template>
      </EmptyState>
    </div>

    <ModalBase
      :open="open"
      size="xl"
      :title="form.id ? t('auctionsAdmin.edit') : t('auctionsAdmin.create')"
      @close="open = false"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('auctionsAdmin.form.title') }}</label>
          <input v-model="form.title" :class="control" />
        </div>

        <div class="sm:col-span-2">
          <label class="mb-1.5 block text-sm font-medium text-heading">
            {{ t('auctionsAdmin.form.description') }}
          </label>
          <textarea
            v-model="form.description"
            :rows="3"
            class="w-full rounded-lg border border-themed bg-transparent p-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('auctionsAdmin.form.opensAt') }}</label>
          <input v-model="form.opensAt" type="datetime-local" :class="control" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('auctionsAdmin.form.closesAt') }}</label>
          <input v-model="form.closesAt" type="datetime-local" :class="control" />
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">
            {{ t('auctionsAdmin.form.commission') }}
          </label>
          <input
            v-model.number="form.commissionPercent"
            type="number"
            :min="0"
            :max="30"
            :step="0.5"
            :class="control"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('auctionsAdmin.form.status') }}</label>
          <select v-model="form.status" :class="control">
            <option v-for="status in STATUSES" :key="status" :value="status">
              {{ t(`status.auction.${status}`) }}
            </option>
          </select>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">
            {{ t('auctionsAdmin.form.auctioneer') }}
          </label>
          <select v-model.number="form.auctioneerId" :class="control">
            <option v-for="a in store.auctioneers" :key="a.id" :value="a.id">
              {{ a.name }}
            </option>
          </select>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('auctionsAdmin.form.location') }}</label>
          <input v-model="form.location" :class="control" />
        </div>

        <div class="sm:col-span-2">
          <p class="mb-1.5 text-sm font-medium text-heading">{{ t('auctionsAdmin.form.categories') }}</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="category in store.categories"
              :key="category.id"
              type="button"
              :class="`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                form.categoryIds.includes(category.id)
                  ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                  : 'border-themed text-body hover:text-heading'
              }`"
              @click="toggleCategory(category.id)"
            >
              <IconBase :name="category.icon" :size="13" />
              {{ category.name }}
            </button>
          </div>
        </div>

        <div class="sm:col-span-2">
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('auctionsAdmin.form.notice') }}</label>
          <textarea
            v-model="form.notice"
            :rows="4"
            class="w-full rounded-lg border border-themed bg-transparent p-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          />
          <p class="mt-1 text-xs text-muted">{{ t('auctionsAdmin.form.noticeHint') }}</p>
        </div>

        <div class="sm:col-span-2">
          <label class="mb-1.5 block text-sm font-medium text-heading">
            {{ t('auctionsAdmin.form.paymentTerms') }}
          </label>
          <textarea
            v-model="form.paymentTerms"
            :rows="3"
            class="w-full rounded-lg border border-themed bg-transparent p-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          />
          <p class="mt-1 text-xs text-muted">{{ t('auctionsAdmin.form.paymentTermsHint') }}</p>
        </div>
      </div>

      <template #footer="{ close }">
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="close()"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="submit"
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
import { auctioneerById, auctionVolume, lotsOfAuction } from '@/data/query'
import { formatCurrencyCompact, formatDate, fromInputDateTime, toInputDateTime } from '@/lib/format'
import type { Auction, AuctionStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import AuctionStatusPill from '@/components/au/AuctionStatusPill.vue'

const STATUSES: AuctionStatus[] = ['agendado', 'aberto', 'encerrado']

interface FormState {
  id?: number
  title: string
  description: string
  notice: string
  paymentTerms: string
  opensAt: string
  closesAt: string
  commissionPercent: number
  auctioneerId: number
  status: AuctionStatus
  location: string
  categoryIds: number[]
}

function toForm(auction?: Auction, fallbackAuctioneer = 1): FormState {
  if (!auction) {
    const now = new Date()
    const later = new Date(Date.now() + 7 * 86_400_000)
    return {
      title: '',
      description: '',
      notice: '',
      paymentTerms: '',
      opensAt: toInputDateTime(now.toISOString()),
      closesAt: toInputDateTime(later.toISOString()),
      commissionPercent: 5,
      auctioneerId: fallbackAuctioneer,
      status: 'agendado',
      location: '',
      categoryIds: [],
    }
  }
  return {
    id: auction.id,
    title: auction.title,
    description: auction.description,
    notice: auction.notice.join('\n'),
    paymentTerms: auction.paymentTerms.join('\n'),
    opensAt: toInputDateTime(auction.opensAt),
    closesAt: toInputDateTime(auction.closesAt),
    commissionPercent: auction.commissionPercent,
    auctioneerId: auction.auctioneerId,
    status: auction.status,
    location: auction.location,
    categoryIds: [...auction.categoryIds],
  }
}

const { t, locale } = useI18n()
usePageTitle(() => t('auctionsAdmin.title'))

const store = useAuctionStore()
const ui = useUiStore()

const open = ref(false)
const form = ref<FormState>(toForm(undefined, store.auctioneers[0]?.id ?? 1))

const rows = computed(() => [...store.auctions].sort((a, b) => b.opensAt.localeCompare(a.opensAt)))

function openNew() {
  form.value = toForm(undefined, store.auctioneers[0]?.id ?? 1)
  open.value = true
}

function openEdit(auction: Auction) {
  form.value = toForm(auction)
  open.value = true
}

function toggleCategory(id: number) {
  const list = form.value.categoryIds
  form.value.categoryIds = list.includes(id) ? list.filter((c) => c !== id) : [...list, id]
}

function submit() {
  store.saveAuction({
    id: form.value.id,
    title: form.value.title || t('auctionsAdmin.new'),
    description: form.value.description,
    notice: form.value.notice
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean),
    paymentTerms: form.value.paymentTerms
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean),
    opensAt: fromInputDateTime(form.value.opensAt),
    closesAt: fromInputDateTime(form.value.closesAt),
    commissionPercent: Number(form.value.commissionPercent) || 0,
    auctioneerId: Number(form.value.auctioneerId),
    status: form.value.status,
    location: form.value.location,
    categoryIds: form.value.categoryIds,
  })
  open.value = false
  ui.notifySuccess(t('auctionsAdmin.saved'))
}

function remove(auction: Auction) {
  if (!window.confirm(t('auctionsAdmin.confirmRemove', { title: auction.title }))) return
  store.removeAuction(auction.id)
  ui.notify(t('auctionsAdmin.removed'), 'warning')
}

const control =
  'h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring'
</script>
