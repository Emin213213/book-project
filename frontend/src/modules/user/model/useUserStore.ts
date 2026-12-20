import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthSession, User, LoginData, RegisterData } from './user.types';
import * as userService from '../api/userService.ts';

interface UserState {
  user: User | null;
  isAuth: boolean;
  accessToken: string | undefined;
  authSessionId: string | undefined;
  error: string | null;
  setSession: (session: AuthSession) => void;
  login: (data: LoginData) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  loginGoogle: (code: string) => Promise<boolean>;
  /** Отзывает сессию на сервере и очищает локальное состояние. */
  logout: () => Promise<void>;
  /** Только локальная очистка: для случаев, когда сервер уже отверг сессию (401). */
  clearSession: () => void;
  /** Обновляет номер локально, после подтверждения на сервере. */
  setPhone: (phone: string) => void;
  /** Подтягивает профиль с сервера: локальная копия могла устареть. */
  refreshUser: () => Promise<void>;
  updateProfile: (
    data: Partial<Pick<User, 'name' | 'email' | 'phone' | 'avatar'>>,
  ) => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  clearError: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuth: false,
      accessToken: undefined,
      authSessionId: undefined,
      error: null,

      setSession: (session: AuthSession) =>
        set({
          user: session.user,
          accessToken: session.accessToken,
          authSessionId: crypto.randomUUID(),
          isAuth: true,
          error: null,
        }),

      login: async (data: LoginData) => {
        const session = await userService.login(data);
        if (session) {
          get().setSession(session);
          return true;
        }
        set({ error: 'Неверный email или пароль' });
        return false;
      },

      loginGoogle: async (code: string) => {
        const session = await userService.loginWithGoogle(code);
        if (session) {
          get().setSession(session);
          return true;
        }
        set({ error: 'Ошибка авторизации через Google' });
        return false;
      },

      register: async (data: RegisterData) => {
        try {
          const user = await userService.register(data);
          set({ user, isAuth: true, error: null });
          return true;
        } catch {
          set({ error: 'Этот email уже зарегистрирован' });
          return false;
        }
      },

      logout: async () => {
        try {
          await userService.logout();
        } finally {
          get().clearSession();
        }
      },

      clearSession: () =>
        set({
          user: null,
          accessToken: undefined,
          authSessionId: undefined,
          isAuth: false,
          error: null,
        }),

      setPhone: (phone: string) =>
        set((state) => ({
          user: state.user ? { ...state.user, phone } : null,
        })),

      refreshUser: async () => {
        const { accessToken } = get();
        if (!accessToken) return;
        const user = await userService.getCurrentUser();
        // Пока шёл запрос, пользователь мог выйти или войти в другой аккаунт.
        if (get().accessToken === accessToken) {
          set({ user });
        }
      },

      updateProfile: async (data) => {
        const { user } = get();
        if (!user) return;
        const updated = await userService.updateProfile(user.id, data);
        set({ user: updated });
      },

      changePassword: async (oldPassword, newPassword) => {
        const { user } = get();
        if (!user) return false;
        const success = await userService.changePassword(user.id, oldPassword, newPassword);
        if (!success) set({ error: 'Неверный текущий пароль' });
        else set({ error: null });
        return success;
      },

      clearError: () => set({ error: null }),
    }),
    { name: 'book-app-user' },
  ),
);
