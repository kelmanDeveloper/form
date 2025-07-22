<template>
  <n-card class="account-item">
    <div class="account-fields">
      <!-- Поле Метка -->
      <div class="field-group">
        <label class="field-label">Метка</label>
        <n-input
          v-model:value="labelString"
          placeholder="Введите метки через ;"
          maxlength="50"
          show-count
          :status="hasError('labels') ? 'error' : undefined"
          @blur="updateField('labels', labelString)"
        />
        <div v-if="hasError('labels')" class="error-message">
          {{ getFieldError('labels') }}
        </div>
      </div>

      <!-- Поле Тип записи -->
      <div class="field-group">
        <label class="field-label required">Тип записи</label>
        <n-select
          v-model:value="localAccount.type"
          :options="typeOptions"
          @update:value="updateField('type', $event)"
        />
      </div>

      <!-- Поле Логин -->
      <div class="field-group">
        <label class="field-label required">Логин</label>
        <n-input
          v-model:value="localAccount.login"
          placeholder="Введите логин"
          maxlength="100"
          show-count
          :status="hasError('login') ? 'error' : undefined"
          @blur="updateField('login', localAccount.login)"
        />
        <div v-if="hasError('login')" class="error-message">
          {{ getFieldError('login') }}
        </div>
      </div>

      <!-- Поле Пароль -->
      <div v-if="localAccount.type === 'Локальная'" class="field-group">
        <label class="field-label required">Пароль</label>
        <n-input
          v-model:value="localAccount.password"
          type="password"
          placeholder="Введите пароль"
          maxlength="100"
          show-count
          show-password-on="click"
          :status="hasError('password') ? 'error' : undefined"
          @blur="updateField('password', localAccount.password)"
        />
        <div v-if="hasError('password')" class="error-message">
          {{ getFieldError('password') }}
        </div>
      </div>
    </div>

    <div class="account-actions">
      <n-button
        type="error"
        size="small"
        @click="$emit('delete', account.id)"
        :render-icon="() => h(NIcon, null, () => h(DeleteOutlined))"
      >
        Удалить
      </n-button>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { ref, computed, watch, h } from 'vue'
import { NCard, NInput, NSelect, NButton, NIcon } from 'naive-ui'
import { DeleteOutlined } from '@vicons/antd'
import { useAccountsStore } from '@/stores/accounts'
import type { Account, AccountType } from '@/types'

interface Props {
  account: Account
}

interface Emits {
  (e: 'update', id: string, field: keyof Account, value: any): void
  (e: 'delete', id: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const accountsStore = useAccountsStore()

// Локальная копия аккаунта для двусторонней привязки
const localAccount = ref<Account>({ ...props.account })

// Строковое представление меток для инпута
const labelString = ref(props.account.labels.map((l: any) => l.text).join('; '))

// Опции для выбора типа записи
const typeOptions = [
  { label: 'Локальная', value: 'Локальная' as AccountType },
  { label: 'LDAP', value: 'LDAP' as AccountType }
]

// Обновление локальной копии при изменении пропса
watch(() => props.account, (newAccount: any) => {
  localAccount.value = { ...newAccount }
  labelString.value = newAccount.labels.map((l: any) => l.text).join('; ')
}, { deep: true })

// Функция обновления поля
const updateField = (field: keyof Account, value: any) => {
  emit('update', props.account.id, field, value)
}

// Проверка наличия ошибки в поле
const hasError = (field: string): boolean => {
  return accountsStore.hasFieldError(props.account.id, field)
}

// Получение текста ошибки для поля
const getFieldError = (field: string): string => {
  const errors = accountsStore.getAccountErrors(props.account.id)
  const fieldError = errors.find((error: any) => error.field === field)
  return fieldError?.message || ''
}
</script>

<style scoped>
.account-item {
  margin-bottom: 16px;
}

.account-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.field-label.required::after {
  content: ' *';
  color: #d03050;
}

.error-message {
  color: #d03050;
  font-size: 12px;
  margin-top: 4px;
}

.account-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

@media (max-width: 768px) {
  .account-fields {
    grid-template-columns: 1fr;
  }
}
</style> 