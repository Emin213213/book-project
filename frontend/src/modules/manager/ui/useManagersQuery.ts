import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';


import { getManagers } from '../api/managerService';
import { useUserStore } from '@/modules/user';
import type { Manager } from '../model/manager.types';

export function useManagersQuery(): UseQueryResult<readonly Manager[], Error> {
  const session = useUserStore((state) => state.authSessionId);
  const accessToken = useUserStore((state) => state.accessToken);

  return useQuery({
    queryKey: ['order-managers', session],
    enabled: Boolean(accessToken),
    queryFn: ({ signal }) => getManagers(signal),
  });
}
