import type { ReactElement, ReactNode } from "react";

import styles from "./UserDetailPage.module.css";

type UserSectionProps = {
  readonly title: string;
  readonly description: string;
  readonly children: ReactNode;
};


export default function UserSection({
  title,
  description,
  children,
}: UserSectionProps): ReactElement {
  return (
    <section className={styles.card}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <p className={styles.sectionDescription}>{description}</p>
      </header>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}
