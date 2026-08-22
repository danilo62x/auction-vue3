<template>
  <Badge :color="PAYMENT_COLOR[status]" dot>{{ t(`status.payment.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { PaymentStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const PAYMENT_COLOR: Record<PaymentStatus, Color> = {
  pendente: 'warning',
  pago: 'success',
  atrasado: 'error',
}

defineProps<{ status: PaymentStatus }>()

const { t } = useI18n()
</script>
