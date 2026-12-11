import { useState } from 'react';

import {
  useSendPhoneCodeMutation,
  useVerifyPhoneCodeMutation,
} from '../api/usePhoneLoginMutations';
import { formatPhoneCode } from '../lib/formatPhoneCode';
import { getPhoneLoginErrorMessage } from '../lib/getPhoneLoginErrorMessage';

export interface PhoneLogin {
  readonly phone: string;
  readonly code: string;
  readonly codeSent: boolean;
  readonly errorMessage: string | undefined;
  readonly isPending: boolean;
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
  const sendMutation = useSendPhoneCodeMutation();
  const verifyMutation = useVerifyPhoneCodeMutation();
  const error = verifyMutation.error ?? sendMutation.error;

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
    sendMutation.mutate({ phone: phone.trim() }, { onSuccess: () => setCodeSent(true) });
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
    changePhone,
    changeCode,
    sendCode,
    verifyCode,
    backToPhone,
  };
}
