import type { ReactElement } from "react";

import AdminCard from "@/shared/ui/admin-card/AdminCard";
import Icon from "@/shared/ui/Icon";
import styles from "@/pages/admin/managers/ui/ManagersPage.module.css";

type UserSearchCardProps = {
  readonly value: string;
  readonly isSearching: boolean;
  readonly onChange: (nextValue: string) => void;
};

/** Отдельная карточка поиска: только поле ввода, результаты показывает список ниже. */
export default function UserSearchCard({
  value,
  isSearching,
  onChange,
}: UserSearchCardProps): ReactElement {
  return (
    <AdminCard title="Пошук користувача" icon="person_search">
      <div className={styles.searchPanel} role="search">
        <label className={styles.label} htmlFor="user-email-search">
          Email користувача
        </label>
        <div className={styles.searchField}>
          <Icon name="search" className={styles.searchIcon} />
          <input
            id="user-email-search"
            className={styles.searchInput}
            type="text"
            inputMode="email"
            autoComplete="off"
            placeholder="Наприклад, ivan@example.com"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
          {value !== "" && (
            <button
              type="button"
              className={styles.searchClear}
              aria-label="Очистити пошук"
              title="Очистити пошук"
              onClick={() => onChange("")}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
        <p className={styles.searchHint} aria-live="polite">
          {isSearching
            ? "Шукаємо…"
            : "Введіть email або його частину — список нижче відфільтрується автоматично."}
        </p>
      </div>
    </AdminCard>
  );
}
