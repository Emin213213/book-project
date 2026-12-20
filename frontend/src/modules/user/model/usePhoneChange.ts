import { useEffect, useState } from 'react';

import {
  useConfirmPhoneChangeMutation,
  useRequestPhoneChangeMutation,
} from '../api/usePhoneChangeMutations';
import { formatPhoneCode } from '../lib/formatPhoneCode';
import { getPhoneChangeErrorMessage } from '../lib/getPhoneChangeErrorMessage';

const RESEND_COOLDOWN_SECONDS = 60;
const SECOND_MS = 1_000;

export interface PhoneChange {
  readonly phone: string;
  readonly code: string;
  readonly codeSent: boolean;
  readonly errorMessage: string | undefined;
  readonly isPending: boolean;
  readonly resendSecondsLeft: number;
  readonly changePhone: (value: string) => void;
  readonly changeCode: (value: string) => void;
  readonly requestCode: () => void;
  readonly confirmCode: () => void;
  readonly backToPhone: () => void;
}

export function usePhoneChange(onSuccess: () => void): PhoneChange {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);
  const requestMutation = useRequestPhoneChangeMutation();
  const confirmMutation = useConfirmPhoneChangeMutation();
  const error = confirmMutation.error ?? requestMutation.error;

  useEffect(() => {
    if (resendSecondsLeft === 0) {
      return undefined;
    }

    const timerId = setTimeout(() => setResendSecondsLeft(resendSecondsLeft - 1), SECOND_MS);

    return () => clearTimeout(timerId);
  }, [resendSecondsLeft]);

  const resetErrors = (): void => {
    requestMutation.reset();
    confirmMutation.reset();
  };

  const changePhone = (value: string): void => {
    resetErrors();
    setPhone(value);
  };

  const changeCode = (value: string): void => {
    resetErrors();
    setCode(formatPhoneCode(value));
  };

  const requestCode = (): void => {
    resetErrors();
    setCode('');
    requestMutation.mutate(
      { phone: phone.trim() },
      {
        onSuccess: () => {
          setCodeSent(true);
          setResendSecondsLeft(RESEND_COOLDOWN_SECONDS);
        },
      },
    );
  };

  const backToPhone = (): void => {
    resetErrors();
    setCode('');
    setCodeSent(false);
  };

  const confirmCode = (): void => {
    resetErrors();
    confirmMutation.mutate(
      { phone: phone.trim(), code },
      {
        onSuccess: () => {
          backToPhone();
          setPhone('');
          onSuccess();
        },
      },
    );
  };

  return {
    phone,
    code,
    codeSent,
    errorMessage: error ? getPhoneChangeErrorMessage(error) : undefined,
    isPending: requestMutation.isPending || confirmMutation.isPending,
    resendSecondsLeft,
    changePhone,
    changeCode,
    requestCode,
    confirmCode,
    backToPhone,
  };
}
