import { useMutation } from "@tanstack/react-query";
import type { ReactElement } from "react";

import { useAdminRolesQuery } from "@/modules/access/api/useAdminRolesQuery";
import type { AdminRole } from "@/modules/access/model/admin-role.types";
import { getToggleUserRoleMutationOptions } from "@/modules/user/api/adminUserMutationOptions";
import type { ToggleUserRoleInput } from "@/modules/user/api/adminUserMutationOptions";
import type { AdminUser } from "@/modules/user/api/adminUserService";
import { getAdminUserErrorMessage } from "@/modules/user/lib/getAdminUserErrorMessage";

import styles from "./UserDetailPage.module.css";

const ADMIN_SLUG = "admin";
const ROLE_RADIO_NAME = "staff-role";

const ROLE_DESCRIPTIONS: Readonly<Record<string, string | undefined>> = {
  manager: "Обробляє замовлення покупців.",
  moderator: "Модерує відгуки та переглядає замовлення.",
};

type UserRolePickerProps = {
  readonly user: AdminUser;
  readonly readOnly: boolean;
  readonly onRoleToggled: (input: ToggleUserRoleInput) => void;
};


export default function UserRolePicker({
  user,
  readOnly,
  onRoleToggled,
}: UserRolePickerProps): ReactElement {
  const rolesQuery = useAdminRolesQuery();
  const toggleRole = useMutation(
    getToggleUserRoleMutationOptions({ userId: user.id, onToggled: onRoleToggled }),
  );

  const staffRoles = (rolesQuery.data?.data ?? []).filter((role) => role.assignable_to_staff);
  const currentRole = user.roles.find((role) => staffRoles.some((option) => option.id === role.id));
  const isAdmin = user.roles.some((role) => role.slug === ADMIN_SLUG);
  const isDisabled = readOnly || toggleRole.isPending;

  const isAssigned = (role: AdminRole): boolean => currentRole?.id === role.id;

  const assignRole = (role: AdminRole): void => {
    toggleRole.mutate({
      role: { id: role.id, name: role.name, slug: role.slug },
      checked: true,
    });
  };

  const removeCurrentRole = (): void => {
    if (currentRole) {
      toggleRole.mutate({ role: currentRole, checked: false });
    }
  };

  return (
    <>
      {rolesQuery.isPending && (
        <p className={styles.hint} role="status">
          Завантаження ролей…
        </p>
      )}

      {rolesQuery.isError && (
        <p className={styles.hintError} role="alert">
          Не вдалося завантажити ролі.
        </p>
      )}

      {rolesQuery.isSuccess && isAdmin && (
        <p className={styles.hint} role="note">
          Роль адміністратора не можна змінити тут.
        </p>
      )}

      {rolesQuery.isSuccess && !isAdmin && (
        <div className={styles.roleOptions} role="radiogroup" aria-label="Роль користувача">
          <label
            className={`${styles.roleOption} ${currentRole ? "" : styles.roleOptionActive}`}
          >
            <input
              type="radio"
              name={ROLE_RADIO_NAME}
              checked={currentRole === undefined}
              disabled={isDisabled}
              onChange={removeCurrentRole}
            />
            <span className={styles.roleText}>
              <span className={styles.roleName}>Без службової ролі</span>
            </span>
          </label>

          {staffRoles.map((role) => (
            <label
              key={role.id}
              className={`${styles.roleOption} ${isAssigned(role) ? styles.roleOptionActive : ""}`}
            >
              <input
                type="radio"
                name={ROLE_RADIO_NAME}
                checked={isAssigned(role)}
                disabled={isDisabled}
                onChange={() => assignRole(role)}
              />
              <span className={styles.roleText}>
                <span className={styles.roleName}>{role.name}</span>
                {ROLE_DESCRIPTIONS[role.slug] && (
                  <span className={styles.roleDescription}>{ROLE_DESCRIPTIONS[role.slug]}</span>
                )}
              </span>
            </label>
          ))}
        </div>
      )}

      {toggleRole.isError && (
        <p className={styles.hintError} role="alert">
          {getAdminUserErrorMessage(toggleRole.error)}
        </p>
      )}
    </>
  );
}
