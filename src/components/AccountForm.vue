<template>
  <div class="account-form">
    <div class="form-header">
      <h1>Учетные записи</h1>
      <n-button type="primary" @click="addNewAccount" size="large" circle>
        <template #icon>
          <n-icon><PlusOutlined /></n-icon>
        </template>
      </n-button>
    </div>

    <div class="form-hint">
      <n-alert type="info" title="Подсказка">
        Для указания несколких меток разделяйте их символом ";" (точка с запятой)
      </n-alert>
    </div>

    <div class="accounts-list">
      <div v-if="accountsStore.accounts.length === 0" class="empty-state">
        <n-empty description="Учетные записи не найдены">
          <template #extra>
            <n-button @click="addNewAccount">Добавить первую запись</n-button>
          </template>
        </n-empty>
      </div>

      <AccountItem
        v-for="account in accountsStore.accounts"
        :key="account.id"
        :account="account"
        @update="handleAccountUpdate"
        @delete="handleAccountDelete"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { NButton, NIcon, NAlert, NEmpty } from 'naive-ui'
import { PlusOutlined } from '@vicons/antd'
import { useAccountsStore } from '@/stores/accounts'
import AccountItem from './AccountItem.vue'
import type { Account } from '@/types'

const accountsStore = useAccountsStore()

const addNewAccount = () => {
  accountsStore.addAccount()
}

const handleAccountUpdate = (id: string, field: keyof Account, value: any) => {
  accountsStore.updateAccountField(id, field, value)
}

const handleAccountDelete = (id: string) => {
  accountsStore.removeAccount(id)
}

</script>

<style scoped>
.account-form {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.form-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
}

.form-hint {
  margin-bottom: 24px;
}

.accounts-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
</style> 