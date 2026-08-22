<template>
  <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-10">
      <h1 class="text-title-sm font-bold text-heading">{{ t('howItWorks.title') }}</h1>
      <p class="mt-2 text-base text-muted">{{ t('howItWorks.subtitle') }}</p>
    </header>

    <!-- ---- Passo a passo ---- -->
    <section>
      <h2 class="text-xl font-bold text-heading">{{ t('howItWorks.stepsTitle') }}</h2>
      <ol class="mt-5 space-y-4">
        <li v-for="(step, i) in STEPS" :key="step.key" class="surface-card flex gap-4 rounded-2xl border p-5">
          <span
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"
          >
            <IconBase :name="step.icon" :size="20" />
          </span>
          <div class="min-w-0">
            <p class="text-xs font-semibold uppercase tracking-wider text-brand-500">
              {{ String(i + 1).padStart(2, '0') }}
            </p>
            <h3 class="mt-1 font-semibold text-heading">{{ t(`howItWorks.steps.${step.key}.title`) }}</h3>
            <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ t(`howItWorks.steps.${step.key}.text`) }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- ---- Taxas e prazos ---- -->
    <section class="mt-12">
      <h2 class="text-xl font-bold text-heading">{{ t('howItWorks.feesTitle') }}</h2>
      <dl class="mt-5 grid gap-4 sm:grid-cols-2">
        <div v-for="fee in FEES" :key="fee.key" class="surface-card rounded-2xl border p-5">
          <dt class="flex items-center gap-2 font-semibold text-heading">
            <IconBase :name="fee.icon" :size="16" class-name="text-brand-500" />
            {{ t(`howItWorks.fees.${fee.key}`) }}
          </dt>
          <dd class="mt-2 text-sm text-muted">{{ t(`howItWorks.fees.${fee.key}Value`) }}</dd>
        </div>
      </dl>
    </section>

    <!-- ---- Perguntas frequentes ---- -->
    <section class="mt-12">
      <h2 class="text-xl font-bold text-heading">{{ t('howItWorks.faqTitle') }}</h2>
      <div class="surface-card mt-5 divide-y divide-themed overflow-hidden rounded-2xl border">
        <div v-for="key in FAQ" :key="key">
          <button
            type="button"
            :aria-expanded="open === key"
            class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            @click="open = open === key ? null : key"
          >
            <span class="min-w-0 text-sm font-medium text-heading">{{ t(`howItWorks.faq.${key}`) }}</span>
            <IconBase
              :name="open === key ? 'chevron-up' : 'chevron-down'"
              :size="18"
              class-name="shrink-0 text-muted"
            />
          </button>
          <p v-if="open === key" class="px-5 pb-5 text-sm leading-relaxed text-muted">
            {{ t(`howItWorks.faq.${key.replace('q', 'a')}`) }}
          </p>
        </div>
      </div>
    </section>

    <!-- ---- Chamada final ---- -->
    <section class="mt-12 overflow-hidden rounded-2xl bg-brand-500 px-6 py-10 text-center">
      <h2 class="text-2xl font-bold text-white">{{ t('howItWorks.ctaTitle') }}</h2>
      <p class="mt-2 text-sm text-white/80">{{ t('howItWorks.ctaText') }}</p>
      <RouterLink
        to="/leiloes"
        class="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
      >
        <IconBase name="gavel" :size="16" />
        {{ t('howItWorks.ctaButton') }}
      </RouterLink>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const STEPS = [
  { key: 's1', icon: 'user-check' },
  { key: 's2', icon: 'search' },
  { key: 's3', icon: 'gavel' },
  { key: 's4', icon: 'timer' },
  { key: 's5', icon: 'wallet' },
]

const FEES = [
  { key: 'commission', icon: 'percent' },
  { key: 'payment', icon: 'credit-card' },
  { key: 'withdrawal', icon: 'truck' },
  { key: 'giveUp', icon: 'alert-triangle' },
]

const FAQ = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']

const { t } = useI18n()
usePageTitle(() => t('howItWorks.title'))

const open = ref<string | null>('q1')
</script>
