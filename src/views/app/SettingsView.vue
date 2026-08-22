<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />

    <div class="surface-card rounded-2xl border p-5">
      <Tabs v-model="tab" :tabs="tabItems">
        <!-- Perfil -->
        <div v-if="tab === 0" class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
            <input v-model="name" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
            <input v-model="email" type="email" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.role') }}</label>
            <input v-model="role" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">
              {{ t('settings.profile.registration') }}
            </label>
            <input v-model="registration" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.phone') }}</label>
            <input v-model="phone" :class="control" />
          </div>
          <div class="sm:col-span-2">
            <button
              type="button"
              class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
              @click="saveProfile"
            >
              <IconBase name="check" :size="16" />
              {{ t('common.save') }}
            </button>
          </div>
        </div>

        <!-- Casa de leilões -->
        <div v-else-if="tab === 1" class="grid gap-4 sm:grid-cols-2">
          <div class="sm:col-span-2">
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.house.name') }}</label>
            <input v-model="house.name" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.house.document') }}</label>
            <input v-model="house.document" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.house.city') }}</label>
            <input v-model="house.city" :class="control" />
          </div>
          <div class="sm:col-span-2">
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.house.address') }}</label>
            <input v-model="house.address" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.house.site') }}</label>
            <input v-model="house.site" :class="control" />
          </div>
          <div class="sm:col-span-2">
            <button
              type="button"
              class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
              @click="ui.notifySuccess(t('settings.saved'))"
            >
              <IconBase name="check" :size="16" />
              {{ t('common.save') }}
            </button>
          </div>
        </div>

        <!-- Regras do pregão -->
        <div v-else-if="tab === 2" class="space-y-5">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.rules.commission') }}</label>
              <input
                type="number"
                :min="0"
                :max="30"
                :step="0.5"
                :value="rules.commission"
                :class="control"
                @input="rules.commission = toNumber($event)"
              />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.rules.increment') }}</label>
              <input
                type="number"
                :min="1"
                :step="50"
                :value="rules.increment"
                :class="control"
                @input="rules.increment = toNumber($event)"
              />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.rules.paymentDays') }}</label>
              <input
                type="number"
                :min="0"
                :value="rules.paymentDays"
                :class="control"
                @input="rules.paymentDays = toNumber($event)"
              />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">
                {{ t('settings.rules.withdrawalDays') }}
              </label>
              <input
                type="number"
                :min="0"
                :value="rules.withdrawalDays"
                :class="control"
                @input="rules.withdrawalDays = toNumber($event)"
              />
            </div>
          </div>

          <ul class="divide-y divide-themed">
            <li v-for="key in RULE_TOGGLES" :key="key" class="flex items-center justify-between gap-4 py-3">
              <span class="min-w-0 text-sm text-body">{{ t(`settings.rules.${key}`) }}</span>
              <SwitchToggle v-model="rules[key]" />
            </li>
          </ul>

          <button
            type="button"
            class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="ui.notifySuccess(t('settings.saved'))"
          >
            <IconBase name="check" :size="16" />
            {{ t('common.save') }}
          </button>
        </div>

        <!-- Preferências -->
        <div v-else class="space-y-6">
          <div class="flex items-center justify-between gap-4">
            <div class="min-w-0">
              <p class="text-sm font-medium text-heading">{{ t('settings.preferences.darkMode') }}</p>
              <p class="mt-0.5 text-xs text-muted">{{ t('settings.preferences.darkModeHint') }}</p>
            </div>
            <SwitchToggle :model-value="ui.darkMode" @update:model-value="(v: boolean) => ui.setDarkMode(v)" />
          </div>

          <div>
            <p class="mb-2 text-sm font-medium text-heading">{{ t('settings.preferences.language') }}</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="lang in LANGUAGES"
                :key="lang.code"
                type="button"
                :class="[
                  'inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition',
                  locale === lang.code
                    ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                    : 'border-themed text-body hover:text-heading',
                ]"
                @click="setLanguage(lang.code)"
              >
                <span aria-hidden="true">{{ lang.flag }}</span>
                {{ lang.label }}
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between gap-4 border-t border-themed pt-5">
            <span class="min-w-0 text-sm text-body">{{ t('settings.preferences.emailAlerts') }}</span>
            <SwitchToggle v-model="emailAlerts" />
          </div>

          <div class="border-t border-themed pt-5">
            <button
              type="button"
              class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="ui.openCookieBanner()"
            >
              <IconBase name="cookie" :size="16" />
              {{ t('settings.preferences.cookieBanner') }}
            </button>
          </div>

          <div class="rounded-xl border border-error-200 bg-error-50 p-5 dark:border-error-500/30 dark:bg-error-500/10">
            <p class="text-sm font-semibold text-error-700 dark:text-error-500">{{ t('settings.danger.title') }}</p>
            <p class="mt-1 text-xs text-muted">{{ t('settings.danger.text') }}</p>
            <button
              type="button"
              class="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-error-500 px-4 text-sm font-medium text-white transition hover:bg-error-600"
              @click="onReset"
            >
              <IconBase name="refresh-cw" :size="16" />
              {{ t('settings.danger.button') }}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useAuctionStore } from '@/stores/auction'
import { LANGUAGES, setLanguage } from '@/i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'

const control =
  'h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring'

const RULE_TOGGLES = ['autoExtend', 'requireDocs', 'hideReserve'] as const

const { t, locale } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()
const store = useAuctionStore()

const tab = ref(0)
const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const role = ref(auth.user?.role ?? '')
const registration = ref(auth.user?.registration ?? '')
const phone = ref('(11) 3255-4180')

const house = ref({
  name: 'Martelo Leilões Ltda.',
  document: '18.***.***/0001-92',
  address: 'Rua Boa Vista, 254 — conjunto 91',
  city: 'São Paulo/SP',
  site: 'martelo.com.br',
})

const rules = ref({
  commission: 5,
  increment: 500,
  paymentDays: 2,
  withdrawalDays: 10,
  autoExtend: true,
  requireDocs: true,
  hideReserve: true,
})

const emailAlerts = ref(true)

const tabItems = computed(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.house'), icon: 'briefcase' },
  { label: t('settings.tabs.rules'), icon: 'shield' },
  { label: t('settings.tabs.preferences'), icon: 'settings' },
])

const toNumber = (e: Event) => Number((e.target as HTMLInputElement).value)

function saveProfile() {
  auth.updateProfile({
    name: name.value,
    email: email.value,
    role: role.value,
    registration: registration.value,
  })
  ui.notifySuccess(t('settings.saved'))
}

function onReset() {
  store.reset()
  ui.notify(t('settings.danger.done'), 'warning')
}
</script>
