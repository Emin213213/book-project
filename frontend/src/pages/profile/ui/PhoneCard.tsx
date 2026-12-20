import { useState } from 'react';
import type { ReactElement, SubmitEvent } from 'react';
import { toast } from 'react-hot-toast';

import { usePhoneChange } from '@/modules/user';
import Icon from '@/shared/ui/Icon.tsx';

import styles from './ProfilePage.module.css';

const CODE_LENGTH = 7;
const CODE_PATTERN = '[0-9]{3}-[0-9]{3}';

interface PhoneCardProps {
  readonly currentPhone: string;
}

/** Карточка профиля: показывает текущий номер и меняет его через код из SMS. */
export default function PhoneCard({ currentPhone }: PhoneCardProps): ReactElement {
  const [isEditing, setIsEditing] = useState(false);
  const phoneChange = usePhoneChange(() => {
    setIsEditing(false);
    toast.success('Номер телефону збережено');
  });
  const isResendBlocked = phoneChange.resendSecondsLeft > 0;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (phoneChange.codeSent) {
      phoneChange.confirmCode();
    } else {
      phoneChange.requestCode();
    }
  };

  const handleCancel = (): void => {
    phoneChange.backToPhone();
    phoneChange.changePhone('');
    setIsEditing(false);
  };

  return (
    <section className={`${styles.form} ${styles.phoneCard}`}>
      <div className={styles.phoneRow}>
        <span className={styles.phoneIcon}>
          <Icon name="phone" />
        </span>
        <div className={styles.phoneInfo}>
          <h3 className={styles.phoneTitle}>Номер телефону</h3>
          <p className={styles.phoneValue}>{currentPhone || 'Не вказано'}</p>
        </div>
        {!isEditing && (
          <button
            type="button"
            className={styles.phoneSecondaryBtn}
            onClick={() => setIsEditing(true)}
          >
            {currentPhone ? 'Змінити' : 'Додати'}
          </button>
        )}
      </div>

      {isEditing && (
        <form className={styles.phoneForm} onSubmit={handleSubmit}>
          {phoneChange.codeSent ? (
            <div>
              <label className={styles.label} htmlFor="profile-phone-code">
                Код із SMS, надісланий на {phoneChange.phone}
              </label>
              <input
                key="code"
                id="profile-phone-code"
                className={styles.input}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000-000"
                pattern={CODE_PATTERN}
                title="Шість цифр у форматі 000-000"
                maxLength={CODE_LENGTH}
                value={phoneChange.code}
                onChange={(event) => phoneChange.changeCode(event.target.value)}
                aria-invalid={phoneChange.errorMessage !== undefined}
                aria-describedby="profile-phone-error"
                disabled={phoneChange.isPending}
                autoFocus
                required
              />
              <div className={styles.phoneLinks}>
                <button
                  type="button"
                  className={styles.phoneLinkBtn}
                  onClick={phoneChange.requestCode}
                  disabled={phoneChange.isPending || isResendBlocked}
                >
                  {isResendBlocked
                    ? `Надіслати ще раз через ${phoneChange.resendSecondsLeft} с`
                    : 'Надіслати код ще раз'}
                </button>
                <button
                  type="button"
                  className={styles.phoneLinkBtn}
                  onClick={phoneChange.backToPhone}
                  disabled={phoneChange.isPending}
                >
                  Інший номер
                </button>
              </div>
            </div>
          ) : (
            <div>
              <label className={styles.label} htmlFor="profile-phone">
                Новий номер
              </label>
              <input
                key="phone"
                id="profile-phone"
                className={styles.input}
                type="tel"
                autoComplete="tel"
                placeholder="+380 (XX) XXX-XX-XX"
                value={phoneChange.phone}
                onChange={(event) => phoneChange.changePhone(event.target.value)}
                aria-invalid={phoneChange.errorMessage !== undefined}
                aria-describedby="profile-phone-error"
                disabled={phoneChange.isPending}
                autoFocus
                required
              />
              <p className={styles.phoneHint}>Надішлемо SMS з кодом підтвердження.</p>
            </div>
          )}

          <p id="profile-phone-error" className={styles.phoneError} role="alert">
            {phoneChange.errorMessage}
          </p>

          <div className={styles.phoneActions}>
            <button
              type="button"
              className={styles.phoneSecondaryBtn}
              onClick={handleCancel}
              disabled={phoneChange.isPending}
            >
              Скасувати
            </button>
            <button type="submit" className={styles.btnPrimary} disabled={phoneChange.isPending}>
              {phoneChange.codeSent ? 'Підтвердити' : 'Отримати код'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
