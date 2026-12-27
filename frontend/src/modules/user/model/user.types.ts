export interface User {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  createdAt: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface SendPhoneCodeData {
  readonly phone: string;
}

/** Подтверждение входа по телефону кодом из SMS. */
export interface VerifyPhoneCodeData {
  readonly phone: string;
  readonly code: string;
  readonly rememberMe?: boolean;
}

/** Запрос SMS-кода на новый номер. */
export interface RequestPhoneChangeData {
  readonly phone: string;
}

/** Подтверждение смены номера кодом из SMS. */
export interface ConfirmPhoneChangeData {
  readonly phone: string;
  readonly code: string;
}

export interface UnnothorizedTokenData {
  token: string | null;
}

export interface ResetPassword {
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export const ErrorCode = {
  USER_EMAIL_ALREADY_EXISTS: 'USER_EMAIL_ALREADY_EXISTS',
  USER_PHONE_ALREADY_EXISTS: 'USER_PHONE_ALREADY_EXISTS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  INVALID_PHONE_NUMBER: 'INVALID_PHONE_NUMBER',
  INVALID_PHONE_CODE: 'INVALID_PHONE_CODE',
  PHONE_CODE_EXPIRED: 'PHONE_CODE_EXPIRED',
  INVALID_FORMAT_EMAIL: 'INVALID_FORMAT_EMAIL',
  INVALID_USER_NAME: 'INVALID_USER_NAME',
  EMPTY_USER_UPDATE: 'EMPTY_USER_UPDATE',
  SELF_UPDATE_FORBIDDEN: 'SELF_UPDATE_FORBIDDEN',
  SUPER_ADMIN_UPDATE_FORBIDDEN: 'SUPER_ADMIN_UPDATE_FORBIDDEN',
  SELF_IMPERSONATION_FORBIDDEN: 'SELF_IMPERSONATION_FORBIDDEN',
  SUPER_ADMIN_IMPERSONATION_FORBIDDEN: 'SUPER_ADMIN_IMPERSONATION_FORBIDDEN',
  IMPERSONATION_PRIVILEGE_ESCALATION: 'IMPERSONATION_PRIVILEGE_ESCALATION',
  NESTED_IMPERSONATION_FORBIDDEN: 'NESTED_IMPERSONATION_FORBIDDEN',
  PASSWORD_CONFIRMATION_MISMATCH: 'PASSWORD_CONFIRMATION_MISMATCH',
  PASSWORD_RESET_TOKEN_INVALID: 'PASSWORD_RESET_TOKEN_INVALID',
  PASSWORD_RESET_TOKEN_EXPIRED: 'PASSWORD_RESET_TOKEN_EXPIRED',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export type AuthSession = {
  readonly accessToken: string;
  readonly user: User;
};

/** Профиль пользователя в том виде, в котором его отдаёт бэкенд. */
export type UserResponse = {
  readonly id: string;
  readonly firstName?: string | null;
  readonly lastName?: string | null;
  readonly email: string;
  readonly phone?: string | null;
  readonly createdAt: string;
};

export type AuthResponse = {
  readonly accessToken: string;
  readonly user: UserResponse;
};
