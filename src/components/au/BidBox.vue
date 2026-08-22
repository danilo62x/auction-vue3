<template>
  <aside class="surface-card rounded-2xl border p-5 shadow-theme-md">
    <!-- ---- Preço atual, sempre derivado do maior lance ---- -->
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div class="min-w-0">
        <p class="text-xs text-muted">{{ count ? t('lot.currentPrice') : t('lot.startPrice') }}</p>
        <p class="truncate text-3xl font-bold text-heading">{{ formatCurrency(price, locale) }}</p>
        <p class="mt-1 text-xs text-muted">
          {{ count ? t('common.bidsCount', { count }, count) : t('lot.noBidsYet') }}
        </p>
      </div>
      <div class="text-right">
        <template v-if="live">
          <p class="text-xs text-muted">{{ t('countdown.endsIn') }}</p>
          <Countdown :target="lot.closesAt" size="lg" />
        </template>
        <template v-else-if="scheduled && auction">
          <p class="text-xs text-muted">{{ t('countdown.opensIn') }}</p>
          <Countdown :target="auction.opensAt" size="lg" mode="opens" />
        </template>
        <p v-else class="text-sm font-medium text-muted">{{ t('countdown.ended') }}</p>
      </div>
    </div>

    <p
      v-if="live && left.urgent"
      class="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-error-50 px-3 py-1.5 text-xs font-medium text-error-600 dark:bg-error-500/15 dark:text-error-500"
    >
      <IconBase name="timer" :size="14" />
      {{ t('countdown.finalSeconds') }}
    </p>

    <!-- ---- Situação do participante ---- -->
    <p
      v-if="iBid && live"
      class="mt-4 rounded-lg px-3 py-2 text-sm font-medium"
      :class="
        winning
          ? 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500'
          : 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500'
      "
    >
      {{ winning ? t('bid.winning') : t('bid.outbid') }}
    </p>

    <!-- ---- Caixa de lance ----
         `novalidate`: a validação do lance é nossa — a mensagem precisa dizer
         o mínimo exato em vez do balão nativo do navegador. -->
    <form v-if="live" novalidate class="mt-5 space-y-4" @submit.prevent="submit">
      <div class="grid grid-cols-2 gap-3 text-sm">
        <div class="min-w-0">
          <p class="text-xs text-muted">{{ t('lot.increment') }}</p>
          <p class="truncate font-medium text-body">{{ formatCurrency(lot.increment, locale) }}</p>
        </div>
        <div class="min-w-0 text-right">
          <p class="text-xs text-muted">{{ t('lot.minimumNext') }}</p>
          <p class="truncate font-semibold text-brand-600 dark:text-brand-400">
            {{ formatCurrency(minimum, locale) }}
          </p>
        </div>
      </div>

      <div>
        <label for="bid-amount" class="mb-1.5 block text-sm font-medium text-heading">{{ t('bid.yourBid') }}</label>
        <input
          id="bid-amount"
          v-model="amount"
          type="number"
          inputmode="numeric"
          :min="minimum"
          :step="lot.increment"
          :class="CONTROL"
        />
        <p class="mt-1 text-xs text-muted">{{ t('bid.minimum', { value: formatCurrency(minimum, locale) }) }}</p>
      </div>

      <div class="flex flex-wrap gap-2">
        <span class="text-xs text-muted">{{ t('bid.quickBid') }}</span>
        <button
          v-for="step in QUICK_STEPS"
          :key="step"
          type="button"
          class="rounded-full border border-themed px-3 py-1 text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
          @click="amount = String(minimum + lot.increment * (step - 1))"
        >
          {{ formatCurrency(minimum + lot.increment * (step - 1), locale) }}
        </button>
      </div>

      <p
        v-if="error"
        class="flex items-start gap-2 rounded-lg bg-error-50 px-3 py-2 text-sm text-error-600 dark:bg-error-500/15 dark:text-error-500"
      >
        <IconBase name="alert-triangle" :size="16" class-name="mt-0.5" />
        <span>{{ error }}</span>
      </p>

      <button
        type="submit"
        class="focus-ring flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
      >
        <IconBase name="gavel" :size="18" />
        {{ t('bid.placeBid') }}
      </button>

      <!-- ---- Lance automático ---- -->
      <div class="rounded-xl border border-dashed border-themed p-4">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-sm font-medium text-heading">{{ t('bid.autoTitle') }}</p>
            <p class="mt-0.5 text-xs text-muted">{{ t('bid.autoHint') }}</p>
          </div>
          <SwitchToggle v-model="autoOn" size="sm" />
        </div>

        <div v-if="autoOn" class="mt-3">
          <label for="bid-max" class="mb-1.5 block text-xs font-medium text-heading">{{ t('bid.autoMax') }}</label>
          <input
            id="bid-max"
            v-model="maxAmount"
            type="number"
            inputmode="numeric"
            :min="minimum"
            :step="lot.increment"
            :placeholder="String(minimum + lot.increment * 5)"
            class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body outline-none focus:border-brand-300"
          />
        </div>

        <div
          v-if="myAuto"
          class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-brand-50 px-3 py-2 dark:bg-brand-500/10"
        >
          <span class="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400">
            <IconBase name="zap" :size="13" />
            {{ t('bid.autoActive', { value: formatCurrency(myAuto.maxAmount, locale) }) }}
          </span>
          <button
            type="button"
            class="text-xs font-medium text-error-500 hover:text-error-600"
            @click="turnAutoOff"
          >
            {{ t('bid.autoCancel') }}
          </button>
        </div>
      </div>
    </form>

    <div v-else class="mt-5 space-y-3">
      <p
        v-if="scheduled && auction"
        class="rounded-lg bg-warning-50 px-3 py-2 text-sm text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
      >
        {{ t('lot.auctionScheduled', { date: formatDateTime(auction.opensAt, locale) }) }}
      </p>
      <div v-else-if="lot.status === 'arrematado' && award" class="rounded-xl bg-success-50 p-4 dark:bg-success-500/10">
        <p class="inline-flex items-center gap-2 text-sm font-semibold text-success-700 dark:text-success-500">
          <IconBase name="award" :size="16" />
          {{ t('lot.sold', { value: formatCurrency(award.amount, locale) }) }}
        </p>
        <p class="mt-1 text-xs text-muted">{{ t('lot.soldBy', { name: winner?.name ?? '—' }) }}</p>
        <dl class="mt-3 space-y-1 text-xs">
          <div class="flex justify-between gap-3">
            <dt class="text-muted">{{ t('myBids.commission') }}</dt>
            <dd class="font-medium text-body">{{ formatCurrency(award.commission, locale) }}</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt class="text-muted">{{ t('myBids.totalDue') }}</dt>
            <dd class="font-semibold text-heading">{{ formatCurrency(award.amount + award.commission, locale) }}</dd>
          </div>
        </dl>
      </div>
      <p v-else-if="lot.status === 'retirado'" class="rounded-lg bg-gray-100 px-3 py-2 text-sm text-body dark:bg-gray-800">
        {{ t('lot.withdrawn') }}
      </p>
      <div v-else-if="reserveUnmet(lot, store.bids)" class="rounded-xl bg-warning-50 p-4 dark:bg-warning-500/10">
        <p class="inline-flex items-center gap-2 text-sm font-semibold text-warning-700 dark:text-warning-500">
          <IconBase name="shield" :size="16" />
          {{ t('lot.reserveNotMet') }}
        </p>
        <p class="mt-1 text-xs text-muted">{{ t('lot.reserveNotMetDesc') }}</p>
      </div>
      <p v-else class="rounded-lg bg-gray-100 px-3 py-2 text-sm text-body dark:bg-gray-800">{{ t('lot.noSale') }}</p>
    </div>

    <!-- ---- Reserva e comissão ---- -->
    <div class="mt-5 space-y-2 border-t border-themed pt-4 text-xs text-muted">
      <p v-if="lot.reservePrice !== null && live" class="flex items-start gap-2">
        <IconBase name="shield" :size="14" class-name="mt-0.5" />
        <span>{{ t('lot.reserve') }} {{ t('lot.reserveHint') }}</span>
      </p>
      <p v-if="auction" class="flex items-start gap-2">
        <IconBase name="percent" :size="14" class-name="mt-0.5" />
        <span>{{ t('bid.commissionNote', { percent: auction.commissionPercent }) }}</span>
      </p>
      <p v-if="live && auction" class="flex items-start gap-2">
        <IconBase name="calculator" :size="14" class-name="mt-0.5" />
        <span>
          {{ t('myBids.totalDue') }}:
          <strong class="font-semibold text-body">
            {{ formatCurrency(price + commissionOf(price, auction.commissionPercent), locale) }}
          </strong>
        </span>
      </p>
    </div>

    <div class="mt-4">
      <WatchButton :lot-id="lot.id" variant="full" />
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuctionStore } from '@/stores/auction'
import { useUiStore } from '@/stores/ui'
import { useWatchStore } from '@/stores/watch'
import { useNow } from '@/composables/useNow'
import { VISITOR_BIDDER_ID } from '@/data/mock'
import {
  auctionById,
  awardOfLot,
  bidCount,
  bidderById,
  commissionOf,
  currentPrice,
  minimumBid,
  reserveUnmet,
  timeLeft,
  topBid,
} from '@/data/query'
import { formatCurrency, formatDateTime } from '@/lib/format'
import type { Lot } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import Countdown from './Countdown.vue'
import WatchButton from './WatchButton.vue'

/**
 * Caixa de lance do lote.
 *
 * Concentra as regras que este template precisa acertar: preço derivado do
 * maior lance válido, incremento mínimo obrigatório, cronômetro em tempo real,
 * lance automático com teto e comissão calculada sobre o arremate.
 */
const props = defineProps<{ lot: Lot }>()

const CONTROL =
  'h-12 w-full rounded-lg border border-themed bg-transparent px-3 text-base font-semibold text-heading outline-none focus:border-brand-300 focus-ring'
const QUICK_STEPS = [1, 2, 5]

const { t, locale } = useI18n()
const now = useNow()
const store = useAuctionStore()
const ui = useUiStore()
const watchStore = useWatchStore()

const auction = computed(() => auctionById(store.auctions, props.lot.auctionId))
const price = computed(() => currentPrice(props.lot, store.bids))
const minimum = computed(() => minimumBid(props.lot, store.bids))
const count = computed(() => bidCount(store.bids, props.lot.id))
const leading = computed(() => topBid(store.bids, props.lot.id))
const winning = computed(() => leading.value?.bidderId === VISITOR_BIDDER_ID)
const iBid = computed(() =>
  store.bids.some((b) => b.lotId === props.lot.id && b.bidderId === VISITOR_BIDDER_ID && !b.canceled)
)
const myAuto = computed(() =>
  store.autoBids.find((a) => a.lotId === props.lot.id && a.bidderId === VISITOR_BIDDER_ID)
)
const award = computed(() => awardOfLot(store.awards, props.lot.id))
const winner = computed(() => (award.value ? bidderById(store.bidders, award.value.bidderId) : undefined))

const left = computed(() => timeLeft(props.lot.closesAt, now.value))
const live = computed(
  () => props.lot.status === 'aberto' && auction.value?.status === 'aberto' && !left.value.expired
)
const scheduled = computed(() => auction.value?.status === 'agendado')

const amount = ref(String(minimum.value))
const autoOn = ref(false)
const maxAmount = ref('')
const error = ref('')

// Quando alguém cobre o lance, o mínimo muda e o campo acompanha.
watch(minimum, (value) => {
  amount.value = String(value)
})

function submit() {
  error.value = ''

  const value = Number(amount.value)
  if (!Number.isFinite(value) || value <= 0) {
    error.value = t('bid.errorInvalid')
    return
  }

  const ceiling = autoOn.value ? Number(maxAmount.value) : NaN
  const result = store.placeBid({
    lotId: props.lot.id,
    bidderId: VISITOR_BIDDER_ID,
    amount: value,
    maxAmount: autoOn.value && Number.isFinite(ceiling) && ceiling >= value ? ceiling : null,
  })

  if (!result.ok) {
    switch (result.error) {
      case 'below-minimum':
        error.value = t('bid.errorBelow', { value: formatCurrency(result.minimum ?? minimum.value, locale.value) })
        break
      case 'blocked':
        error.value = t('bid.errorBlocked')
        break
      case 'over-limit':
        error.value = t('bid.errorLimit', { value: formatCurrency(result.limit ?? 0, locale.value) })
        break
      case 'not-enabled':
        error.value = t('bid.errorNotEnabled')
        break
      default:
        error.value = t('bid.errorClosed')
    }
    return
  }

  if (result.bid) watchStore.rememberBid(result.bid.id)
  ui.notifySuccess(t('bid.success', { value: formatCurrency(value, locale.value) }))

  // O robô de outro participante pode ter coberto na mesma hora.
  const covered = result.autoBids?.filter((b) => b.bidderId !== VISITOR_BIDDER_ID) ?? []
  if (covered.length) {
    const last = covered[covered.length - 1]
    ui.notifyWarning(t('bid.outbidByAuto', { value: formatCurrency(last.amount, locale.value) }))
  }
}

function turnAutoOff() {
  store.setAutoBid(props.lot.id, VISITOR_BIDDER_ID, null)
  autoOn.value = false
  maxAmount.value = ''
  ui.notify(t('bid.autoCanceled'), 'info')
}
</script>
