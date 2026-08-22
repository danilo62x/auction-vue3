<template>
  <span class="hidden" aria-hidden="true" />
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { useNow } from '@/composables/useNow'
import { useAuctionStore } from '@/stores/auction'

/**
 * Fecha os lotes cujo cronômetro zerou — sem recarregar a página.
 *
 * Fica montado uma única vez, no `App`, e reaproveita o mesmo relógio de 1
 * segundo dos cronômetros dos cards.
 */
const now = useNow()
const store = useAuctionStore()

watch(now, (value) => store.settleDue(value), { immediate: true })
</script>
