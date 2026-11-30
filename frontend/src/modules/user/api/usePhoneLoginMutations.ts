import type {UseMutationResult} from '@tanstack/react-query';
import {useMutation} from '@tanstack/react-query';

import type {AuthSession, SendPhoneCodeData, VerifyPhoneCodeData} from '../model/user.types';
import {useUserStore} from '../model/useUserStore';
import {sendPhoneCode, verifyPhoneCode} from './userService';

export function useSendPhoneCodeMutation(): UseMutationResult<void, Error, SendPhoneCodeData> {
  return useMutation({ mutationFn: sendPhoneCode });
}

export function useVerifyPhoneCodeMutation(): UseMutationResult<
  AuthSession,
  Error,
  VerifyPhoneCodeData
> {
  const setSession = useUserStore((state) => state.setSession);

  return useMutation({
    mutationFn: verifyPhoneCode,
    onSuccess: (session) => setSession(session),
  });
}
