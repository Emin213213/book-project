import { getAdminUsers } from '@/modules/user/api/adminUserService';
import type { AdminUser } from '@/modules/user/api/adminUserService';

import type { Manager } from '../model/manager.types';

function toManager(user: AdminUser): Manager {
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return { id: user.id, name: name || user.email };
}


export async function getManagers(signal?: AbortSignal): Promise<readonly Manager[]> {
  const firstPage = await getAdminUsers(1, signal, 'manager');
  const managers = firstPage.data.map(toManager);

  const remainingPages = Array.from(
    { length: Math.max(0, firstPage.meta.last_page - 1) },
    (_, index) => index + 2,
  );

  for (const page of remainingPages) {
    const response = await getAdminUsers(page, signal, 'manager');
    managers.push(...response.data.map(toManager));
  }

  return managers;
}
