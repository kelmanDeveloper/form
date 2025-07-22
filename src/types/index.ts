export interface LabelTag {
  text: string;
}

export enum AccountType {
  LDAP = 'LDAP',
  LOCAL = 'Локальная'
}

export interface Account {
  id: string;
  labels: LabelTag[];
  type: AccountType;
  login: string;
  password: string | null;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface AccountFormState {
  accounts: Account[];
  errors: Record<string, ValidationError[]>;
} 