import { useMutation } from "@tanstack/react-query";
import type { ReactElement } from "react";

import { useAdminRolesQuery } from "@/modules/access/api/useAdminRolesQuery";
import type { AdminRole } from "@/modules/access/model/admin-role.types";
import { getToggleUserRoleMutationOptions } from "@/modules/user/api/adminUserMutationOptions";
import type { ToggleUserRoleInput } from "@/modules/user/api/adminUserMutationOptions";
import type { AdminUser } from "@/modules/user/api/adminUserService";
import { getAdminUserErrorMessage } from "@/modules/user/lib/getAdminUserErrorMessage";

import styles from "./UserDetailPage.module.css";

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
  const userRoleIds = new Set(user.roles.map((role) => role.id));

  const isAssigned = (role: AdminRole): boolean => userRoleIds.has(role.id);

  const toggle = (role: AdminRole, checked: boolean): void => {
    toggleRole.mutate({ role: { id: role.id, name: role.name, slug: role.slug }, checked });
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

      {rolesQuery.isSuccess && (
        <div className={styles.roleOptions} role="group" aria-label="Ролі користувача">
          {staffRoles.map((role) => (
            <label
              key={role.id}
              className={`${styles.roleOption} ${isAssigned(role) ? styles.roleOptionActive : ""}`}
            >
              <input
                type="checkbox"
                checked={isAssigned(role)}
                disabled={readOnly || toggleRole.isPending}
                onChange={(event) => toggle(role, event.target.checked)}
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
