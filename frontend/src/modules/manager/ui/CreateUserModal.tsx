import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ReactElement, SubmitEvent } from "react";
import { toast } from "react-hot-toast";

import { ErrorCode } from "@/modules/user";
import { createAdminUser } from "@/modules/user/api/adminUserService";
import type { CreateAdminUser } from "@/modules/user/api/adminUserService";
import { getApiErrorCode } from "@/shared/api/getApiErrorCode";
import Modal from "@/shared/ui/Modal";
import styles from "@/pages/admin/managers/ui/ManagersPage.module.css";

/** Минимальная длина пароля — совпадает с `@MinLength(6)` в `CreateUserDto` на бэкенде. */
const PASSWORD_MIN_LENGTH = 6;

const EMPTY_FORM: CreateAdminUser = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

type CreateUserModalProps = {
  readonly onClose: () => void;
};

function describeCreateError(error: unknown): string {
  if (getApiErrorCode(error) === ErrorCode.USER_EMAIL_ALREADY_EXISTS) {
    return "Користувач з таким email вже існує.";
  }

  return "Не вдалося додати користувача. Перевірте дані та спробуйте ще раз.";
}

/** Модалка создания пользователя через `POST /admin/users`. */
export default function CreateUserModal({ onClose }: CreateUserModalProps): ReactElement {
  const [form, setForm] = useState<CreateAdminUser>(EMPTY_FORM);
  const queryClient = useQueryClient();

  const createUser = useMutation({
    mutationFn: createAdminUser,
    onSuccess: async () => {
      // Сбрасываем все страницы и варианты поиска списка: ключи сравниваются по префиксу.
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Користувача додано");
      onClose();
    },
  });

  function changeField(field: keyof CreateAdminUser, value: string): void {
    setForm((current) => ({ ...current, [field]: value }));
    // Старая ошибка («email вже існує») исчезает, как только пользователь начинает исправлять.
    if (createUser.isError) {
      createUser.reset();
    }
  }

  function closeUnlessPending(): void {
    if (!createUser.isPending) {
      onClose();
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (createUser.isPending) {
      return;
    }

    createUser.mutate({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      // Пароль не обрезаем: пробел может быть его частью.
      password: form.password,
    });
  }

  return (
    <Modal isOpen onClose={closeUnlessPending} title="Новий користувач">
      <form className={styles.createForm} onSubmit={handleSubmit}>
        <div className={styles.createGrid}>
          <label className={styles.group}>
            <span className={styles.label}>Ім’я</span>
            <input
              className={styles.input}
              required
              autoComplete="off"
              value={form.firstName}
              onChange={(event) => changeField("firstName", event.target.value)}
            />
          </label>
          <label className={styles.group}>
            <span className={styles.label}>Прізвище</span>
            <input
              className={styles.input}
              required
              autoComplete="off"
              value={form.lastName}
              onChange={(event) => changeField("lastName", event.target.value)}
            />
          </label>
          <label className={`${styles.group} ${styles.fullWidth}`}>
            <span className={styles.label}>Email</span>
            <input
              className={styles.input}
              type="email"
              required
              autoComplete="off"
              placeholder="name@example.com"
              value={form.email}
              onChange={(event) => changeField("email", event.target.value)}
            />
          </label>
          <label className={styles.group}>
            <span className={styles.label}>Пароль</span>
            <input
              className={styles.input}
              type="password"
              required
              minLength={PASSWORD_MIN_LENGTH}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => changeField("password", event.target.value)}
            />
            <span className={styles.fieldHint}>Мінімум {PASSWORD_MIN_LENGTH} символів</span>
          </label>
        </div>
        <p className={styles.fieldHint}>
          Користувач отримає роль Customer і лист для підтвердження email.
        </p>
        {createUser.isError && (
          <p className={styles.modalError} role="alert">
            {describeCreateError(createUser.error)}
          </p>
        )}
        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.btnCancel}
            disabled={createUser.isPending}
            onClick={closeUnlessPending}
          >
            Скасувати
          </button>
          <button type="submit" className={styles.btnPrimary} disabled={createUser.isPending}>
            {createUser.isPending ? "Створюємо…" : "Створити"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
