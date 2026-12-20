import type { UseMutationResult } from '@tanstack/react-query';
import { useMutation } from '@tanstack/react-query';

import type { ConfirmPhoneChangeData, RequestPhoneChangeData } from '../model/user.types';
import { useUserStore } from '../model/useUserStore';
import { confirmPhoneChange, requestPhoneChange } from './userService';

export function useRequestPhoneChangeMutation(): UseMutationResult<
  void,
  Error,
  RequestPhoneChangeData
> {
  return useMutation({ mutationFn: requestPhoneChange });
}

export function useConfirmPhoneChangeMutation(): UseMutationResult<
  void,
  Error,
  ConfirmPhoneChangeData
> {
  const setPhone = useUserStore((state) => state.setPhone);

  return useMutation({
    mutationFn: confirmPhoneChange,
    onSuccess: (_response, { phone }) => setPhone(phone),
  });
}
