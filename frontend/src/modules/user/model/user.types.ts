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
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  INVALID_PHONE_NUMBER: 'INVALID_PHONE_NUMBER',
  INVALID_PHONE_CODE: 'INVALID_PHONE_CODE',
  PHONE_CODE_EXPIRED: 'PHONE_CODE_EXPIRED',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/** Результат входа после преобразования профиля API. */
export type AuthSession = {
  readonly accessToken: string;
  readonly user: User;
};

/** Ответ сервера на вход по email или OAuth. */
export type AuthResponse = {
  readonly accessToken: string;
  readonly user: {
    readonly id: string;
    readonly firstName?: string | null;
    readonly lastName?: string | null;
    readonly email: string;
    readonly createdAt: string;
  };
};
