<template>
  <span
    v-if="left.expired"
    class="inline-flex items-center gap-1.5 font-medium text-muted"
    :class="[TEXT[size], className]"
  >
    <IconBase v-if="withIcon" name="clock" :size="size === 'lg' ? 18 : 14" />{{ t('countdown.ended') }}
  </span>

  <span
    v-else
    class="inline-flex items-center gap-1.5 font-semibold tabular-nums"
    :class="[TEXT[size], tone, className]"
    :title="new Date(target).toLocaleString()"
  >
    <IconBase v-if="withIcon" :name="left.urgent ? 'timer' : 'clock'" :size="size === 'lg' ? 18 : 14" />
    <span v-if="withLabel" class="font-normal text-muted">{{ label }}</span>{{ clock }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useNow } from '@/composables/useNow'
import { timeLeft } from '@/data/query'
import IconBase from '@/components/ui/IconBase.vue'

type Size = 'sm' | 'md' | 'lg'
type Mode = 'closes' | 'opens'

const props = withDefaults(
  defineProps<{
    /** Data alvo em ISO — normalmente o `closesAt` do lote. */
    target: string
    size?: Size
    mode?: Mode
    /** Mostra o rótulo "Encerra em" antes do relógio. */
    withLabel?: boolean
    /** Ícone de relógio à esquerda. */
    withIcon?: boolean
    className?: string
  }>(),
  { size: 'md', mode: 'closes', withLabel: false, withIcon: false, className: '' }
)

const TEXT: Record<Size, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-lg',
}

const pad = (n: number) => String(n).padStart(2, '0')

const { t } = useI18n()

/**
 * Cronômetro do lote. Lê o relógio compartilhado (`useNow`), então a página
 * inteira roda com um único temporizador, não um por card.
 */
const now = useNow()
const left = computed(() => timeLeft(props.target, now.value))

const tone = computed(() =>
  props.mode === 'opens'
    ? 'text-brand-600 dark:text-brand-400'
    : left.value.urgent
      ? 'text-error-500'
      : 'text-heading'
)

const label = computed(() => (props.mode === 'opens' ? t('countdown.opensIn') : t('countdown.endsIn')))

const clock = computed(() => {
  const l = left.value
  return l.days > 0
    ? `${l.days}${t('countdown.day')} ${pad(l.hours)}${t('countdown.hour')} ${pad(l.minutes)}${t('countdown.minute')}`
    : `${pad(l.hours)}:${pad(l.minutes)}:${pad(l.seconds)}`
})
</script>
