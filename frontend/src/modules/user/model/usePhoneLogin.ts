import { useEffect, useState } from 'react';

import {
  useSendPhoneCodeMutation,
  useVerifyPhoneCodeMutation,
} from '../api/usePhoneLoginMutations';
import { formatPhoneCode } from '../lib/formatPhoneCode';
import { getPhoneLoginErrorMessage } from '../lib/getPhoneLoginErrorMessage';

const RESEND_COOLDOWN_SECONDS = 60;
const SECOND_MS = 1_000;

export interface PhoneLogin {
  readonly phone: string;
  readonly code: string;
  readonly codeSent: boolean;
  readonly errorMessage: string | undefined;
  readonly isPending: boolean;
  readonly resendSecondsLeft: number;
  readonly changePhone: (value: string) => void;
  readonly changeCode: (value: string) => void;
  readonly sendCode: () => void;
  readonly verifyCode: () => void;
  readonly backToPhone: () => void;
}


export function usePhoneLogin(onSuccess: () => void): PhoneLogin {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);
  const sendMutation = useSendPhoneCodeMutation();
  const verifyMutation = useVerifyPhoneCodeMutation();
  const error = verifyMutation.error ?? sendMutation.error;

  useEffect(() => {
    if (resendSecondsLeft === 0) {
      return undefined;
    }

    const timerId = setTimeout(() => setResendSecondsLeft(resendSecondsLeft - 1), SECOND_MS);

    return () => clearTimeout(timerId);
  }, [resendSecondsLeft]);

  const resetErrors = (): void => {
    sendMutation.reset();
    verifyMutation.reset();
  };

  const changePhone = (value: string): void => {
    resetErrors();
    setPhone(value);
  };

  const changeCode = (value: string): void => {
    resetErrors();
    setCode(formatPhoneCode(value));
  };

  const sendCode = (): void => {
    resetErrors();
    setCode('');
    sendMutation.mutate(
      { phone: phone.trim() },
      {
        onSuccess: () => {
          setCodeSent(true);
          setResendSecondsLeft(RESEND_COOLDOWN_SECONDS);
        },
      },
    );
  };

  const verifyCode = (): void => {
    resetErrors();
    verifyMutation.mutate({ phone: phone.trim(), code }, { onSuccess: () => onSuccess() });
  };

  const backToPhone = (): void => {
    resetErrors();
    setCode('');
    setCodeSent(false);
  };

  return {
    phone,
    code,
    codeSent,
    errorMessage: error ? getPhoneLoginErrorMessage(error) : undefined,
    isPending: sendMutation.isPending || verifyMutation.isPending,
    resendSecondsLeft,
    changePhone,
    changeCode,
    sendCode,
    verifyCode,
    backToPhone,
  };
}
