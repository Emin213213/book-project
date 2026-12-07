import type { ReactElement } from "react";

import styles from "./UserDetailPage.module.css";


const ACTIVITY_ROWS = ["Замовлень", "Відгуків"] as const;


export default function UserSidebar(): ReactElement {
  return (
    <aside className={styles.sidebar}>
      <section className={`${styles.card} ${styles.sideCard}`}>
        <h2 className={styles.sideTitle}>Активність</h2>
        <dl className={styles.statList}>
          {ACTIVITY_ROWS.map((label) => (
            <div key={label} className={styles.statRow}>
              <dt>{label}</dt>
              <dd>0</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${styles.card} ${styles.sideCard}`}>
        <h2 className={styles.sideTitle}>Історія змін</h2>
        <p className={styles.hint}>Історія змін поки не ведеться.</p>
      </section>
    </aside>
  );
}
