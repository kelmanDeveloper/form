import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Account, AccountType, LabelTag, ValidationError } from '@/types'

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([])
  const errors = ref<Record<string, ValidationError[]>>({})

  // Загрузка из localStorage при инициализации
  const loadFromStorage = () => {
    const stored = localStorage.getItem('accounts')
    if (stored) {
      try {
        accounts.value = JSON.parse(stored)
      } catch (e) {
        console.error('Ошибка при загрузке данных из localStorage:', e)
      }
    }
  }

  // Сохранение в localStorage
  const saveToStorage = () => {
    localStorage.setItem('accounts', JSON.stringify(accounts.value))
  }

  // Генерация уникального ID
  const generateId = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  // Парсинг меток из строки
  const parseLabels = (labelString: string): LabelTag[] => {
    if (!labelString.trim()) return []
    return labelString
      .split(';')
      .map(text => text.trim())
      .filter(text => text.length > 0)
      .map(text => ({ text }))
  }

  // Валидация поля
  const validateField = (account: Account, field: keyof Account): ValidationError[] => {
    const fieldErrors: ValidationError[] = []

    switch (field) {
      case 'labels':
        const labelString = account.labels.map(l => l.text).join(';')
        if (labelString.length > 50) {
          fieldErrors.push({
            field: 'labels',
            message: 'Метки не должны превышать 50 символов'
          })
        }
        break

      case 'login':
        if (!account.login || account.login.trim().length === 0) {
          fieldErrors.push({
            field: 'login',
            message: 'Логин обязателен для заполнения'
          })
        } else if (account.login.length > 100) {
          fieldErrors.push({
            field: 'login',
            message: 'Логин не должен превышать 100 символов'
          })
        }
        break

      case 'password':
        if (account.type === 'Локальная' as AccountType) {
          if (!account.password || account.password.trim().length === 0) {
            fieldErrors.push({
              field: 'password',
              message: 'Пароль обязателен для локальной учетной записи'
            })
          } else if (account.password.length > 100) {
            fieldErrors.push({
              field: 'password',
              message: 'Пароль не должен превышать 100 символов'
            })
          }
        }
        break
    }

    return fieldErrors
  }

  // Валидация всей учетной записи
  const validateAccount = (account: Account): boolean => {
    const accountErrors: ValidationError[] = []
    
    // Валидируем все поля
    Object.keys(account).forEach(field => {
      const fieldErrors = validateField(account, field as keyof Account)
      accountErrors.push(...fieldErrors)
    })

    errors.value[account.id] = accountErrors
    return accountErrors.length === 0
  }

  // Добавление новой учетной записи
  const addAccount = (): Account => {
    const newAccount: Account = {
      id: generateId(),
      labels: [],
      type: 'Локальная' as AccountType,
      login: '',
      password: ''
    }
    
    accounts.value.push(newAccount)
    errors.value[newAccount.id] = []
    return newAccount
  }

  // Удаление учетной записи
  const removeAccount = (id: string) => {
    const index = accounts.value.findIndex(account => account.id === id)
    if (index !== -1) {
      accounts.value.splice(index, 1)
      delete errors.value[id]
      saveToStorage()
    }
  }

  // Обновление поля учетной записи
  const updateAccountField = (id: string, field: keyof Account, value: any) => {
    const account = accounts.value.find(acc => acc.id === id)
    if (!account) return

    if (field === 'labels' && typeof value === 'string') {
      account.labels = parseLabels(value)
    } else if (field === 'type') {
      account.type = value as AccountType
      // При изменении типа на LDAP скрываем пароль
      if (value === 'LDAP') {
        account.password = null
      } else if (account.password === null) {
        account.password = ''
      }
    } else {
      (account as any)[field] = value
    }

    // Валидация после обновления
    const isValid = validateAccount(account)
    if (isValid) {
      saveToStorage()
    }
  }

  // Получение ошибок для конкретной учетной записи
  const getAccountErrors = (id: string): ValidationError[] => {
    return errors.value[id] || []
  }

  // Проверка наличия ошибок в поле
  const hasFieldError = (accountId: string, field: string): boolean => {
    const accountErrors = getAccountErrors(accountId)
    return accountErrors.some(error => error.field === field)
  }

  // Computed свойства
  const accountsCount = computed(() => accounts.value.length)
  const hasErrors = computed(() => {
    return Object.values(errors.value).some(errorList => errorList.length > 0)
  })

  // Инициализация загрузки данных
  loadFromStorage()

  return {
    accounts,
    errors,
    accountsCount,
    hasErrors,
    addAccount,
    removeAccount,
    updateAccountField,
    validateAccount,
    getAccountErrors,
    hasFieldError,
    parseLabels
  }
}) 