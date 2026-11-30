import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ReactElement } from "react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";

import { ACCESS_PERMISSION, useAccess } from "@/modules/access";
import { useUserStore } from "@/modules/user";
import { deleteAdminUser, searchAdminUsers } from "@/modules/user/api/adminUserService";
import type { AdminUser } from "@/modules/user/api/adminUserService";
import AdminCard from "@/shared/ui/admin-card/AdminCard";
import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import AdminHeader from "@/shared/ui/admin-header/AdminHeader";
import tableStyles from "@/shared/ui/admin-table/AdminTable.module.css";
import EmptyState from "@/shared/ui/EmptyState";
import Icon from "@/shared/ui/Icon";
import Modal from "@/shared/ui/Modal";
import Pagination from "@/shared/ui/Pagination";
import styles from "@/pages/admin/managers/ui/ManagersPage.module.css";

import CreateUserCard from "./CreateUserCard";
import UserSearchCard from "./UserSearchCard";

const SEARCH_DEBOUNCE_MS = 300;

function formatUsersCount(total: number, emailSearch: string): string {
  return emailSearch ? `Знайдено: ${total}` : `Усього: ${total}`;
}

function getUserDisplayName(user: AdminUser): string {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return fullName || user.email;
}

export default function ManagersPage(): ReactElement {
  const [page, setPage] = useState(1);
  const [emailQuery, setEmailQuery] = useState("");
  const emailSearch = useDebouncedValue(emailQuery.trim(), SEARCH_DEBOUNCE_MS);
  const [userToDelete, setUserToDelete] = useState<AdminUser | undefined>(undefined);

  const session = useUserStore((state) => state.authSessionId);
  const queryClient = useQueryClient();
  const access = useAccess();
  const canManageRoles = access.canAccess(ACCESS_PERMISSION.UPDATE_USERS);
  const canAssignRoles = canManageRoles && access.canAccess(ACCESS_PERMISSION.VIEW_ROLES);
  const canDeleteUsers = access.canAccess(ACCESS_PERMISSION.DELETE_USERS);
  const canCreateUsers = access.canAccess(ACCESS_PERMISSION.CREATE_USERS);
  const canShowActions = canAssignRoles || canDeleteUsers;

  const usersQueryKey = ["admin-users", { page, session, emailSearch }] as const;
  const usersQuery = useQuery({
    queryKey: usersQueryKey,
    queryFn: ({ signal }) => searchAdminUsers(page, emailSearch, signal),
    // Пока грузится новый результат поиска, таблица показывает предыдущий, а не мигает.
    placeholderData: keepPreviousData,
  });
  const usersPage = usersQuery.data;

  async function refreshUsers(): Promise<void> {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
      queryClient.invalidateQueries({ queryKey: ["order-managers"] }),
      queryClient.invalidateQueries({ queryKey: ["current-permissions"] }),
    ]);

    const refreshed = queryClient.getQueryState<typeof usersPage>(usersQueryKey);
    if (refreshed?.status === "success" && !refreshed.isInvalidated && refreshed.data) {
      const lastPage = Math.max(1, refreshed.data.meta.last_page);
      setPage((currentPage) => currentPage === page ? Math.min(currentPage, lastPage) : currentPage);
    }
  }

  const deleteUser = useMutation({
    mutationFn: (user: AdminUser) => deleteAdminUser(user.id),
    onSuccess: async () => {
      await refreshUsers();
      setUserToDelete(undefined);
      toast.success("Користувача видалено");
    },
  });

  function changeEmailQuery(nextQuery: string): void {
    setEmailQuery(nextQuery);
    setPage(1);
  }

  function closeDeleteDialog(): void {
    if (deleteUser.isPending) {
      return;
    }

    deleteUser.reset();
    setUserToDelete(undefined);
  }

  return (
    <>
      <AdminHeader title="Користувачі" />

      <UserSearchCard
        value={emailQuery}
        isSearching={emailQuery.trim() !== emailSearch || usersQuery.isFetching}
        onChange={changeEmailQuery}
      />

      {canCreateUsers && <CreateUserCard />}

      <AdminCard
        title="Список користувачів"
        icon="group"
        headerRight={usersPage && (
          <span className={styles.countBadge}>
            {formatUsersCount(usersPage.meta.total, emailSearch)}
          </span>
        )}
      >
        {usersQuery.isPending && (
          <p className={styles.listStatus} role="status">Завантаження користувачів…</p>
        )}
        {usersQuery.isError && (
          <div className={styles.listStatus} role="alert">
            <p>Не вдалося завантажити користувачів.</p>
            <button
              type="button"
              className={styles.btnCancel}
              onClick={() => void usersQuery.refetch()}
            >
              Спробувати ще раз
            </button>
          </div>
        )}
        {usersPage && usersPage.data.length === 0 && (
          <EmptyState
            icon="person_search"
            message={emailSearch ? `Нічого не знайдено за «${emailSearch}»` : "Користувачів немає"}
          />
        )}
        {usersPage && usersPage.data.length > 0 && (
          <>
            <div className={tableStyles.tableWrapper}>
              <table className={tableStyles.table} aria-label="Користувачі">
                <thead>
                  <tr>
                    <th scope="col">Ім’я</th>
                    <th scope="col">Email</th>
                    <th scope="col">Ролі</th>
                    {canShowActions && <th scope="col">Дії</th>}
                  </tr>
                </thead>
                <tbody>
                  {usersPage.data.map((user) => (
                    <tr key={user.id}>
                      <td>{getUserDisplayName(user)}</td>
                      <td>{user.email}</td>
                      <td>{user.roles.map((role) => role.name).join(", ") || "Без ролей"}</td>
                      {canShowActions && (
                        <td>
                          <div className={tableStyles.tableActions}>
                            {canAssignRoles && (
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
                            {canDeleteUsers && (
                              <button
                                type="button"
                                className={`${tableStyles.btnTable} ${tableStyles.btnDelete}`}
                                aria-label={`Видалити користувача ${user.email}`}
                                title="Видалити користувача"
                                onClick={() => setUserToDelete(user)}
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
            {usersPage.meta.last_page > 1 && (
              <Pagination
                page={usersPage.meta.current_page}
                totalPages={usersPage.meta.last_page}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </AdminCard>

      {canDeleteUsers && userToDelete && (
        <Modal isOpen onClose={closeDeleteDialog} title="Видалити користувача">
          <p className={styles.modalMessage}>
            Видалити обліковий запис <strong>{userToDelete.email}</strong> та всі його ролі?
          </p>
          {deleteUser.isError && (
            <p className={styles.modalError} role="alert">
              Не вдалося видалити користувача. {deleteUser.error.message}
            </p>
          )}
          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.btnCancel}
              onClick={closeDeleteDialog}
              disabled={deleteUser.isPending}
            >
              Скасувати
            </button>
            <button
              type="button"
              className={styles.btnDanger}
              disabled={deleteUser.isPending}
              onClick={() => deleteUser.mutate(userToDelete)}
            >
              {deleteUser.isPending ? "Виконується…" : "Видалити користувача"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
