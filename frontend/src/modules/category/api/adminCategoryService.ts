import { API_CLIENT } from "@/shared/api/apiClient";
import type { CategoryInput, CategoryNode, SavedCategory } from "../model/category-node.types";

const ADMIN_CATEGORIES_URL = "/book/admin/categories";

/** Получает все категории деревом: корневые узлы с вложенными ветками. */
export async function getCategoryTree(signal?: AbortSignal): Promise<readonly CategoryNode[]> {
  const response = await API_CLIENT.get<readonly CategoryNode[]>(`${ADMIN_CATEGORIES_URL}/tree`, {
    signal,
  });

  return response.data;
}

/** Создаёт категорию; slug нормализует сервер. */
export async function createAdminCategory(input: CategoryInput): Promise<SavedCategory> {
  const response = await API_CLIENT.post<SavedCategory>(ADMIN_CATEGORIES_URL, input);

  return response.data;
}

/** Меняет только переданные поля категории, в том числе её родителя. */
export async function updateAdminCategory(
  slug: string,
  input: Partial<CategoryInput>,
): Promise<SavedCategory> {
  const response = await API_CLIENT.patch<SavedCategory>(
    `${ADMIN_CATEGORIES_URL}/${encodeURIComponent(slug)}`,
    input,
  );

  return response.data;
}

/** Удаляет категорию. Сервер откажет, если в ней есть подкатегории, товары или книги. */
export async function deleteAdminCategory(slug: string): Promise<void> {
  await API_CLIENT.delete(`${ADMIN_CATEGORIES_URL}/${encodeURIComponent(slug)}`);
}
