import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ReactElement } from "react";
import { toast } from "react-hot-toast";

import { ACCESS_PERMISSION, useAccess } from "@/modules/access";
import { useUserStore } from "@/modules/user";
import { deleteAdminUser, searchAdminUsers } from "@/modules/user/api/adminUserService";
import type { AdminUser } from "@/modules/user/api/adminUserService";
import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import EmptyState from "@/shared/ui/EmptyState";
import Icon from "@/shared/ui/Icon";
import Modal from "@/shared/ui/Modal";
import Pagination from "@/shared/ui/Pagination";
import styles from "@/pages/admin/managers/ui/ManagersPage.module.css";

import CreateUserModal from "./CreateUserModal";
import UserFiltersModal from "./UserFiltersModal";
import UserSearchField from "./UserSearchField";
import UsersTable from "./UsersTable";

const SEARCH_DEBOUNCE_MS = 300;

type OpenDialog = "create" | "filters" | undefined;

function formatUsersCount(total: number, isFiltered: boolean): string {
  return isFiltered ? `Знайдено: ${total}` : `Усього: ${total}`;
}

export default function ManagersPage(): ReactElement {
  const [page, setPage] = useState(1);
  const [emailQuery, setEmailQuery] = useState("");
  const [roleSlugs, setRoleSlugs] = useState<readonly string[]>([]);
  const [openDialog, setOpenDialog] = useState<OpenDialog>(undefined);
  const emailSearch = useDebouncedValue(emailQuery.trim(), SEARCH_DEBOUNCE_MS);
  const [userToDelete, setUserToDelete] = useState<AdminUser | undefined>(undefined);

  const session = useUserStore((state) => state.authSessionId);
  const queryClient = useQueryClient();
  const access = useAccess();
  const canManageRoles = access.canAccess(ACCESS_PERMISSION.UPDATE_USERS);
  const canViewRoles = access.canAccess(ACCESS_PERMISSION.VIEW_ROLES);
  const canAssignRoles = canManageRoles && canViewRoles;
  const canDeleteUsers = access.canAccess(ACCESS_PERMISSION.DELETE_USERS);
  const canCreateUsers = access.canAccess(ACCESS_PERMISSION.CREATE_USERS);
  const isFiltered = emailSearch !== "" || roleSlugs.length > 0;

  const usersQueryKey = ["admin-users", { page, session, emailSearch, roleSlugs }] as const;
  const usersQuery = useQuery({
    queryKey: usersQueryKey,
    queryFn: ({ signal }) => searchAdminUsers(page, { emailSearch, roleSlugs }, signal),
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

  function applyRoleFilter(nextRoleSlugs: readonly string[]): void {
    setRoleSlugs(nextRoleSlugs);
    setPage(1);
    setOpenDialog(undefined);
  }

  function closeDeleteDialog(): void {
    if (deleteUser.isPending) {
      return;
    }

    deleteUser.reset();
    setUserToDelete(undefined);
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Користувачі</h1>
          <p className={styles.pageSubtitle}>Пошук, фільтри та керування ролями</p>
        </div>
        {canCreateUsers && (
          <button
            type="button"
            className={`${styles.btnPrimary} ${styles.btnWithIcon}`}
            onClick={() => setOpenDialog("create")}
          >
            <Icon name="add" />
            Додати користувача
          </button>
        )}
      </header>

      <section className={styles.listCard}>
        <div className={styles.listHeader}>
          <div className={styles.listTitleGroup}>
            <h2 className={styles.listTitle}>Список користувачів</h2>
            {usersPage && (
              <span className={styles.countBadge}>
                {formatUsersCount(usersPage.meta.total, isFiltered)}
              </span>
            )}
          </div>
          <div className={styles.listTools}>
            <UserSearchField
              value={emailQuery}
              isSearching={emailQuery.trim() !== emailSearch || usersQuery.isFetching}
              onChange={changeEmailQuery}
            />
            {canViewRoles && (
              <button
                type="button"
                className={`${styles.btnCancel} ${styles.btnWithIcon}`}
                onClick={() => setOpenDialog("filters")}
              >
                <Icon name="filter_alt" />
                Фільтри
                {roleSlugs.length > 0 && <span className={styles.filterDot} aria-label="активні" />}
              </button>
            )}
          </div>
        </div>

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
            message={isFiltered ? "Нічого не знайдено за цими умовами" : "Користувачів немає"}
          />
        )}
        {usersPage && usersPage.data.length > 0 && (
          <>
            <UsersTable
              users={usersPage.data}
              canEdit={canAssignRoles}
              canDelete={canDeleteUsers}
              onDelete={setUserToDelete}
            />
            <footer className={styles.listFooter}>
              <span>Показано {usersPage.data.length} з {usersPage.meta.total}</span>
              {usersPage.meta.last_page > 1 && (
                <Pagination
                  page={usersPage.meta.current_page}
                  totalPages={usersPage.meta.last_page}
                  onPageChange={setPage}
                />
              )}
            </footer>
          </>
        )}
      </section>

      {canCreateUsers && openDialog === "create" && (
        <CreateUserModal onClose={() => setOpenDialog(undefined)} />
      )}

      {canViewRoles && openDialog === "filters" && (
        <UserFiltersModal
          roleSlugs={roleSlugs}
          onApply={applyRoleFilter}
          onClose={() => setOpenDialog(undefined)}
        />
      )}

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
    </div>
  );
}
