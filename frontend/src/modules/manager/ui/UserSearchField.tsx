import type { ReactElement } from "react";

import Icon from "@/shared/ui/Icon";
import styles from "@/pages/admin/managers/ui/ManagersPage.module.css";

type UserSearchFieldProps = {
  readonly value: string;
  readonly isSearching: boolean;
  readonly onChange: (nextValue: string) => void;
};

/** Компактное поле поиска в шапке списка: результаты фильтруются по мере ввода. */
export default function UserSearchField({
  value,
  isSearching,
  onChange,
}: UserSearchFieldProps): ReactElement {
  return (
    <div className={styles.searchField} role="search" aria-busy={isSearching}>
      <Icon name="search" className={styles.searchIcon} />
      <input
        className={styles.searchInput}
        type="search"
        inputMode="email"
        autoComplete="off"
        aria-label="Пошук користувача за email"
        placeholder="Пошук: email"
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
  );
}
