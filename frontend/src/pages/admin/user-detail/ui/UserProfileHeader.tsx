import type {ReactElement} from "react";

import {RoleBadges} from "@/modules/manager";
import type {AdminUser} from "@/modules/user/api/adminUserService";

import {formatDate} from "./formatUserDates";
import ImpersonateButton from "./ImpersonateButton";
import styles from "./UserDetailPage.module.css";


const SHORT_ID_LENGTH = 8;

type UserProfileHeaderProps = {
    readonly user: AdminUser;
    readonly name: string;
};


export default function UserProfileHeader({user, name}: UserProfileHeaderProps): ReactElement {
    const getInitials = (fullName: string): string =>
        fullName
            .split(/[\s@.]+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0].toUpperCase())
            .join("");

    return (
        <section className={`${styles.card} ${styles.profile}`}>
            <div
                className={styles.avatar}
                aria-hidden="true"
            >
                {getInitials(name)}
            </div>
            <div className={styles.profileInfo}>
                <div className={styles.profileTitleRow}>
                    <h1 className={styles.profileName}>{name}</h1>
                    <RoleBadges roles={user.roles}/>
                </div>
                <span className={styles.profileEmail}>{user.email}</span>
            </div>
            <dl className={styles.profileMeta}>
                <div>
                    <dt>ID</dt>
                    <dd title={user.id}>#{user.id.slice(0, SHORT_ID_LENGTH)}</dd>
                </div>
                <div>
                    <dt>Зареєстрований</dt>
                    <dd>{formatDate(user.createdAt)}</dd>
                </div>
            </dl>
            <ImpersonateButton user={user}/>
        </section>
    );
}
