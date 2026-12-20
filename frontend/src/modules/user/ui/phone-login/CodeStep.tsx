import { useState } from 'react';
import type { ReactElement, SubmitEvent } from 'react';

import styles from '@/shared/ui/AuthForm.module.css';

const CODE_LENGTH = 7;
const CODE_PATTERN = /^\d{3}-\d{3}$/;
const EMPTY_CODE_MESSAGE = 'Введите код из SMS';
const INVALID_FORMAT_MESSAGE = 'Код должен быть в формате 000-000';

interface CodeStepProps {
  readonly phone: string;
  readonly code: string;
  readonly errorMessage?: string;
  readonly isPending: boolean;
  readonly resendSecondsLeft: number;
  readonly onCodeChange: (code: string) => void;
  readonly onSubmit: () => void;
  readonly onResend: () => void;
  readonly onChangePhone: () => void;
}

function validateCode(code: string): string | undefined {
  if (code.trim() === '') {
    return EMPTY_CODE_MESSAGE;
  }

  return CODE_PATTERN.test(code) ? undefined : INVALID_FORMAT_MESSAGE;
}


export default function CodeStep({
  phone,
  code,
  errorMessage,
  isPending,
  resendSecondsLeft,
  onCodeChange,
  onSubmit,
  onResend,
  onChangePhone,
}: CodeStepProps): ReactElement {

  const [validationError, setValidationError] = useState<string | undefined>();
  const displayedError = validationError ?? errorMessage;
  const isResendBlocked = resendSecondsLeft > 0;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const codeError = validateCode(code);
    setValidationError(codeError);

    if (codeError === undefined) {
      onSubmit();
    }
  };

  const handleCodeChange = (value: string): void => {
    setValidationError(undefined);
    onCodeChange(value);
  };

  const handleResend = (): void => {
    setValidationError(undefined);
    onResend();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.group}>
        <label className={styles.label} htmlFor="login-phone-code">
          Код из SMS на номер {phone}
        </label>
        <input
          id="login-phone-code"
          className={`${styles.input} ${styles.codeInput}`}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000-000"
          value={code}
          onChange={(event) => handleCodeChange(event.target.value)}
          maxLength={CODE_LENGTH}
          aria-invalid={displayedError !== undefined}
          aria-describedby={displayedError === undefined ? undefined : 'login-phone-code-error'}
          disabled={isPending}
          autoFocus
          required
        />
        {displayedError && (
          <p id="login-phone-code-error" className={styles.registerForm} role="alert">
            {displayedError}
          </p>
        )}
        <button
          type="button"
          className={styles.resendBtn}
          onClick={handleResend}
          disabled={isPending || isResendBlocked}
        >
          {isResendBlocked
            ? `Отправить повторно через ${resendSecondsLeft} с`
            : 'Отправить код повторно'}
        </button>
        <button
          type="button"
          className={styles.resendBtn}
          onClick={onChangePhone}
          disabled={isPending}
        >
          Изменить номер
        </button>
      </div>
      <button className={styles.submitBtn} type="submit" disabled={isPending}>
        {isPending ? 'Подождите…' : 'Подтвердить'}
      </button>
    </form>
  );
}
