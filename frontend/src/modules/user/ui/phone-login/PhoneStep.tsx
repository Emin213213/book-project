import { useState } from 'react';
import type { ReactElement, SubmitEvent } from 'react';

import styles from '@/shared/ui/AuthForm.module.css';

const EMPTY_PHONE_MESSAGE = 'Введите номер телефона';

interface PhoneStepProps {
  readonly phone: string;
  readonly errorMessage?: string;
  readonly isPending: boolean;
  readonly onPhoneChange: (phone: string) => void;
  readonly onSubmit: () => void;
}

export default function PhoneStep({
  phone,
  errorMessage,
  isPending,
  onPhoneChange,
  onSubmit,
}: PhoneStepProps): ReactElement {
  const [validationError, setValidationError] = useState<string | undefined>();
  const displayedError = validationError ?? errorMessage;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (phone.trim() === '') {
      setValidationError(EMPTY_PHONE_MESSAGE);
      return;
    }

    setValidationError(undefined);
    onSubmit();
  };

  const handlePhoneChange = (value: string): void => {
    setValidationError(undefined);
    onPhoneChange(value);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.group}>
        <label className={styles.label} htmlFor="login-phone">Номер телефона</label>
        <input
          id="login-phone"
          className={styles.input}
          type="tel"
          autoComplete="tel"
          placeholder="+380 (XX) XXX-XX-XX"
          value={phone}
          onChange={(event) => handlePhoneChange(event.target.value)}
          aria-invalid={displayedError !== undefined}
          aria-describedby={displayedError === undefined ? undefined : 'login-phone-error'}
          disabled={isPending}
          required
        />
        {displayedError && (
          <p id="login-phone-error" className={styles.registerForm} role="alert">
            {displayedError}
          </p>
        )}
      </div>
      <button className={styles.submitBtn} type="submit" disabled={isPending}>
        {isPending ? 'Отправляем код…' : 'Войти'}
      </button>
    </form>
  );
}
