import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ReactElement, SubmitEvent } from "react";

import { useAdminRolesQuery } from "@/modules/access/api/useAdminRolesQuery";
import { useUserStore } from "@/modules/user";
import { assignAdminUserRole, findAdminUserByEmail } from "@/modules/user/api/adminUserService";
import AdminCard from "@/shared/ui/admin-card/AdminCard";

import styles from "@/pages/admin/managers/ui/ManagersPage.module.css";

export default function AssignStaffRoleForm(): ReactElement {
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [roleId, setRoleId] = useState("");

  const queryClient = useQueryClient();
  const rolesQuery = useAdminRolesQuery();

  const session = useUserStore((state) => state.authSessionId);
  const canSearch = submittedEmail !== "" && email.trim() === submittedEmail;

  const userQuery = useQuery({
    queryKey: ["admin-users", { email: submittedEmail, session }],
    enabled: canSearch,
    queryFn: async ({ signal }) => (await findAdminUserByEmail(submittedEmail, signal)) ?? null,
  });

  const user = canSearch && userQuery.isSuccess ? userQuery.data : null;

  const assignment = useMutation({
    mutationFn: (selection: { readonly userId: string; readonly roleId: string }) =>
      assignAdminUserRole(selection.userId, selection.roleId),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
      queryClient.invalidateQueries({ queryKey: ["order-managers"] }),
      queryClient.invalidateQueries({ queryKey: ["current-permissions"] }),
    ]),
  });

  const roles = rolesQuery.data?.data.filter((role) => role.assignable_to_staff) ?? [];

  const currentRole = user?.roles.find((role) => roles.some((option) => option.id === role.id));
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim();
  const canSubmit = Boolean(user) && !currentRole && !assignment.isPending && !assignment.isSuccess
    && !rolesQuery.isError
    && roles.some((role) => role.id === roleId);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (user && canSubmit) {
      assignment.mutate({ userId: user.id, roleId });
    }
  }

  function changeEmail(nextEmail: string): void {
    setEmail(nextEmail);
    if (nextEmail.trim() !== submittedEmail) {
      setRoleId("");
      assignment.reset();
    }
  }

  function handleSearch(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const nextEmail = email.trim();

    if (nextEmail === submittedEmail && canSearch) {
      void userQuery.refetch();
      return;
    }
    setSubmittedEmail(nextEmail);
  }

  return (
    <AdminCard title="Призначити службову роль" icon="person_add">
      <form className={styles.addForm} onSubmit={handleSearch}>
        <div className={styles.searchRow}>
          <label className={styles.group}>
            <span className={styles.label}>Email користувача</span>
            <input
              className={styles.input}
              type="email"
              placeholder="name@example.com"
              required
              value={email}
              onChange={(event) => changeEmail(event.target.value)}
            />
          </label>
          <button type="submit" className={styles.btnPrimary}>Знайти</button>
        </div>
        {canSearch && userQuery.isPending && <p role="status">Пошук користувача…</p>}
        {canSearch && userQuery.isError && <p role="alert">Не вдалося знайти користувача.</p>}
        {canSearch && userQuery.data === null && <p>Користувача з таким email не знайдено.</p>}
      </form>
      {user && (
        <form className={styles.assignmentForm} onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <label className={styles.group}>
              <span className={styles.label}>Ім’я</span>
              <input className={styles.input} value={name || user.email} readOnly />
            </label>
            <label className={styles.group}>
              <span className={styles.label}>Службова роль</span>
              <select
                className={styles.input}
                value={roleId}
                disabled={currentRole !== undefined || assignment.isPending || assignment.isSuccess
                  || roles.length === 0}
                onChange={(event) => setRoleId(event.target.value)}
              >
                <option value="">Оберіть роль</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </label>
            <button type="submit" className={styles.btnPrimary} disabled={!canSubmit}>
              {assignment.isPending ? "Призначення…" : "Призначити роль"}
            </button>
          </div>
          {rolesQuery.isPending && <p role="status">Завантаження ролей…</p>}
          {rolesQuery.isSuccess && roles.length === 0 && <p>Службових ролей не знайдено.</p>}
          {currentRole && !assignment.isSuccess && (
            <p className={styles.roleStatus}>Поточна роль — {currentRole.name}.</p>
          )}
          {assignment.isError && <p role="alert">{assignment.error.message}</p>}
          {assignment.isSuccess && (
            <p className={styles.roleStatus} role="status">Роль призначено.</p>
          )}
        </form>
      )}
    </AdminCard>
  );
}
