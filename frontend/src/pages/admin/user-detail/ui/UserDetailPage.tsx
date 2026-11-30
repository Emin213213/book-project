import { useState } from "react";
import type { ReactElement, SubmitEvent } from "react";
import { Link, useLocation } from "react-router-dom";

import { useAdminRolesQuery } from "@/modules/access/api/useAdminRolesQuery";
import type { AdminUser } from "@/modules/user/api/adminUserService";
import AdminCard from "@/shared/ui/admin-card/AdminCard";
import AdminHeader from "@/shared/ui/admin-header/AdminHeader";
import EmptyState from "@/shared/ui/EmptyState";
import Icon from "@/shared/ui/Icon";

import styles from "./UserDetailPage.module.css";

const USERS_LIST_PATH = "/admin/managers";

/** Пользователь приходит из списка через `state` ссылки; `state` типизирован как `unknown`. */
function readUserFromState(state: unknown): AdminUser | undefined {
  if (typeof state !== "object" || state === null || !("user" in state)) {
    return undefined;
  }

  return state.user as AdminUser;
}

function getDisplayName(user: AdminUser): string {
  const fullName = [user.firstName, user.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  return fullName || user.email;
}

function getInitials(name: string): string {
  return name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

/** Сторінка деталей користувача: профіль і вибір службової ролі (поки лише верстка). */
export default function UserDetailPage(): ReactElement {
  const user = readUserFromState(useLocation().state);
  const rolesQuery = useAdminRolesQuery("", user !== undefined);
  const staffRoles =
    rolesQuery.data?.data.filter((role) => role.assignable_to_staff) ?? [];
  const currentStaffRole = user?.roles.find((role) =>
    staffRoles.some((staffRole) => staffRole.id === role.id),
  );
  const [roleId, setRoleId] = useState<string | undefined>(undefined);

  if (!user) {
    return (
      <>
        <AdminHeader title="Користувач" />
        <EmptyState
          icon="person_off"
          message="Відкрийте користувача зі списку"
        />
        <Link to={USERS_LIST_PATH} className={styles.backLink}>
          <Icon name="arrow_back" /> До списку користувачів
        </Link>
      </>
    );
  }

  const name = getDisplayName(user);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    // Збереження ролі буде додано окремо — зараз сторінка лише верстка.
    event.preventDefault();
  }

  return (
    <>
      <AdminHeader title="">
        <nav className={styles.breadcrumb} aria-label="Навігація">
          <Link to={USERS_LIST_PATH} className={styles.breadcrumbLink}>
            Користувачі
          </Link>
          <Icon name="chevron_right" className={styles.breadcrumbSep} />
          <span className={styles.breadcrumbCurrent}>{name}</span>
        </nav>
      </AdminHeader>

      <section className={styles.profile}>
        <div className={styles.avatar} aria-hidden="true">
          {getInitials(name)}
        </div>
        <div className={styles.profileInfo}>
          <h2 className={styles.profileName}>{name}</h2>
          <span className={styles.metaItem}>
            <Icon name="mail_outline" />
            {user.email}
          </span>
          <div className={styles.roleChips}>
            {user.roles.length === 0 && (
              <span className={styles.chipMuted}>Без ролей</span>
            )}
            {user.roles.map((role) => (
              <span key={role.id} className={styles.chip}>
                {role.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      <AdminCard title="Службова роль" icon="badge">
        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>Роль</span>
            <select
              className={styles.select}
              value={roleId ?? currentStaffRole?.id ?? ""}
              disabled={!rolesQuery.isSuccess}
              onChange={(event) => setRoleId(event.target.value)}
            >
              <option value="">Без службової ролі</option>
              {staffRoles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
            {rolesQuery.isPending && (
              <span className={styles.hint}>Завантаження ролей…</span>
            )}
            {rolesQuery.isError && (
              <span className={styles.hintError}>
                Не вдалося завантажити ролі.
              </span>
            )}
          </label>

          <div className={styles.actions}>
            <Link to={USERS_LIST_PATH} className={styles.btnSecondary}>
              Скасувати
            </Link>
            <button type="submit" className={styles.btnPrimary}>
              Зберегти
            </button>
          </div>
        </form>
      </AdminCard>
    </>
  );
}
