import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import type { AdminUser } from "@/modules/user/api/adminUserService";
import Icon from "@/shared/ui/Icon";
import tableStyles from "@/shared/ui/admin-table/AdminTable.module.css";
import styles from "@/pages/admin/managers/ui/ManagersPage.module.css";

import RoleBadges from "./RoleBadge";

type UsersTableProps = {
  readonly users: readonly AdminUser[];
  readonly canEdit: boolean;
  readonly canDelete: boolean;
  readonly onDelete: (user: AdminUser) => void;
};

function getUserDisplayName(user: AdminUser): string {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return fullName || user.email;
}

/** Таблица пользователей с бейджами ролей и кнопками действий. */
export default function UsersTable({
  users,
  canEdit,
  canDelete,
  onDelete,
}: UsersTableProps): ReactElement {
  const canShowActions = canEdit || canDelete;

  return (
    <div className={tableStyles.tableWrapper}>
      <table className={`${tableStyles.table} ${styles.usersTable}`} aria-label="Користувачі">
        <thead>
          <tr>
            <th scope="col">Ім’я</th>
            <th scope="col">Email</th>
            <th scope="col">Ролі</th>
            {canShowActions && <th scope="col" className={styles.actionsCell}>Дії</th>}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td className={styles.nameCell}>{getUserDisplayName(user)}</td>
              <td className={styles.emailCell}>{user.email}</td>
              <td>
                <RoleBadges roles={user.roles} />
              </td>
              {canShowActions && (
                <td className={styles.actionsCell}>
                  <div className={`${tableStyles.tableActions} ${styles.actionsGroup}`}>
                    {canEdit && (
                      <Link
                        to={`/admin/managers/${user.id}`}
                        state={{ user }}
                        className={`${tableStyles.btnTable} ${tableStyles.btnEdit}`}
                        aria-label={`Редагувати користувача ${user.email}`}
                        title="Редагувати користувача"
                      >
                        <Icon name="edit" />
                      </Link>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className={`${tableStyles.btnTable} ${styles.btnDeleteRed}`}
                        aria-label={`Видалити користувача ${user.email}`}
                        title="Видалити користувача"
                        onClick={() => onDelete(user)}
                      >
                        <Icon name="delete_outline" />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
