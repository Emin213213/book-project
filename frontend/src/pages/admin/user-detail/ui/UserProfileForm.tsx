import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { ReactElement, SubmitEvent } from "react";
import { toast } from "react-hot-toast";

import { getUpdateUserMutationOptions } from "@/modules/user/api/adminUserMutationOptions";
import type { AdminUser, UpdateAdminUser } from "@/modules/user/api/adminUserService";
import { getAdminUserErrorMessage } from "@/modules/user/lib/getAdminUserErrorMessage";

import {
  collectProfileChanges,
  normalizeProfileForm,
  toProfileFormValues,
} from "./profileFormChanges";
import type { ProfileFormValues } from "./profileFormChanges";
import styles from "./UserDetailPage.module.css";
import UserSection from "./UserSection";

type UserProfileFormProps = {
  readonly user: AdminUser;
  /** Поля только для чтения, кнопка сохранения скрыта. */
  readonly readOnly: boolean;
  readonly onSaved: (changes: UpdateAdminUser) => void;
};

/** Форма имени, фамилии и email; отправляет на бэкенд только изменённые поля. */
export default function UserProfileForm({
  user,
  readOnly,
  onSaved,
}: UserProfileFormProps): ReactElement {
  const [values, setValues] = useState<ProfileFormValues>(() => toProfileFormValues(user));
  const updateUser = useMutation(getUpdateUserMutationOptions({ userId: user.id, onSaved }));

  const changes = collectProfileChanges(user, values);
  const hasChanges = Object.keys(changes).length > 0;

  function changeField(field: keyof ProfileFormValues, value: string): void {
    setValues((current) => ({ ...current, [field]: value }));
    // Старая ошибка исчезает, как только админ начинает исправлять поле.
    if (updateUser.isError) {
      updateUser.reset();
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (readOnly || !hasChanges || updateUser.isPending) {
      return;
    }

    // В полях остаются ровно те значения, что сохранит бэкенд, — иначе форма считала бы
    // « Іван » и «Іван» разными и кнопка не гасла бы после сохранения.
    setValues(normalizeProfileForm(values));
    updateUser.mutate(changes, { onSuccess: () => toast.success("Зміни збережено") });
  }

  return (
    <form className={styles.main} onSubmit={handleSubmit}>
      <UserSection
        title="Особисті дані"
        description="Ім’я та прізвище бачать менеджери в замовленнях і листах."
      >
        <div className={styles.fieldGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Ім’я</span>
            <input
              className={styles.input}
              required
              readOnly={readOnly}
              autoComplete="off"
              value={values.firstName}
              onChange={(event) => changeField("firstName", event.target.value)}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Прізвище</span>
            <input
              className={styles.input}
              required
              readOnly={readOnly}
              autoComplete="off"
              value={values.lastName}
              onChange={(event) => changeField("lastName", event.target.value)}
            />
          </label>
        </div>
      </UserSection>

      <UserSection
        title="Email"
        description="Використовується для входу та сповіщень про замовлення."
      >
        <label className={styles.field}>
          <span className={styles.label}>Email-адреса</span>
          <input
            className={styles.input}
            type="email"
            required
            readOnly={readOnly}
            autoComplete="off"
            value={values.email}
            onChange={(event) => changeField("email", event.target.value)}
          />
        </label>
        {changes.email !== undefined && (
          <p className={styles.hint}>
            Після збереження користувача буде розлогінено на всіх пристроях, а на стару адресу
            прийде сповіщення.
          </p>
        )}
      </UserSection>

      {updateUser.isError && (
        <p className={styles.hintError} role="alert">
          {getAdminUserErrorMessage(updateUser.error)}
        </p>
      )}

      {!readOnly && (
        <div className={styles.formActions}>
          <button
            type="submit"
            className={styles.btnPrimary}
            disabled={!hasChanges || updateUser.isPending}
          >
            {updateUser.isPending ? "Зберігаємо…" : "Зберегти"}
          </button>
        </div>
      )}
    </form>
  );
}
