import { useState } from "react";
import type { ReactElement, SubmitEvent } from "react";

import { useAdminRolesQuery } from "@/modules/access/api/useAdminRolesQuery";
import Modal from "@/shared/ui/Modal";
import styles from "@/pages/admin/managers/ui/ManagersPage.module.css";

/** Подсказка для фильтров, которые бэкенд (`ListUsersDto`) пока не принимает. */
const NOT_SUPPORTED_HINT = "Поки не підтримується API";

const EMAIL_STATUSES = ["Усі", "Підтверджено", "Не підтверджено"] as const;

type UserFiltersModalProps = {
  readonly roleSlugs: readonly string[];
  readonly onApply: (roleSlugs: readonly string[]) => void;
  readonly onClose: () => void;
};

function toggleSlug(slugs: readonly string[], slug: string): readonly string[] {
  return slugs.includes(slug) ? slugs.filter((current) => current !== slug) : [...slugs, slug];
}

function EmailStatusSegments(): ReactElement {
  return (
    <div className={styles.segmented} role="radiogroup" title={NOT_SUPPORTED_HINT}>
      {EMAIL_STATUSES.map((status, index) => (
        <button
          key={status}
          type="button"
          role="radio"
          aria-checked={index === 0}
          className={`${styles.segment} ${index === 0 ? styles.segmentActive : ""}`}
          disabled
        >
          {status}
        </button>
      ))}
    </div>
  );
}

function RegistrationDateRange(): ReactElement {
  return (
    <div className={styles.createGrid} title={NOT_SUPPORTED_HINT}>
      <label className={styles.group}>
        <span className={styles.subLabel}>Від</span>
        <input className={styles.input} type="date" disabled />
      </label>
      <label className={styles.group}>
        <span className={styles.subLabel}>До</span>
        <input className={styles.input} type="date" disabled />
      </label>
    </div>
  );
}

/**
 * Модалка фильтров списка пользователей.
 * Держит черновик выбора локально: список меняется только по «Показати результати».
 */
export default function UserFiltersModal({
  roleSlugs,
  onApply,
  onClose,
}: UserFiltersModalProps): ReactElement {
  const [draftSlugs, setDraftSlugs] = useState(roleSlugs);
  const rolesQuery = useAdminRolesQuery();
  const roles = rolesQuery.data?.data ?? [];

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    onApply(draftSlugs);
  }

  return (
    <Modal isOpen onClose={onClose} title="Фільтри">
      <form className={styles.filtersForm} onSubmit={handleSubmit}>
        <fieldset className={styles.filterGroup}>
          <legend className={styles.filterLegend}>Роль</legend>
          <div className={styles.chips}>
            {roles.map((role) => (
              <button
                key={role.id}
                type="button"
                className={`${styles.chip} ${draftSlugs.includes(role.slug) ? styles.chipActive : ""}`}
                aria-pressed={draftSlugs.includes(role.slug)}
                onClick={() => setDraftSlugs((current) => toggleSlug(current, role.slug))}
              >
                {role.name}
              </button>
            ))}
            <button type="button" className={styles.chip} disabled title={NOT_SUPPORTED_HINT}>
              Без ролей
            </button>
          </div>
          {rolesQuery.isError && (
            <span className={styles.fieldHint} role="alert">Не вдалося завантажити ролі.</span>
          )}
        </fieldset>

        <fieldset className={styles.filterGroup}>
          <legend className={styles.filterLegend}>Підтвердження email</legend>
          <EmailStatusSegments />
        </fieldset>

        <fieldset className={styles.filterGroup}>
          <legend className={styles.filterLegend}>Дата реєстрації</legend>
          <RegistrationDateRange />
        </fieldset>

        <div className={`${styles.modalFooter} ${styles.modalFooterSpread}`}>
          <button type="button" className={styles.btnCancel} onClick={() => setDraftSlugs([])}>
            Скинути
          </button>
          <button type="submit" className={styles.btnPrimary}>
            Показати результати
          </button>
        </div>
      </form>
    </Modal>
  );
}
