import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryClient, UseMutationResult } from "@tanstack/react-query";

import type { CategoryInput, SavedCategory } from "../model/category-node.types";
import {
  createAdminCategory,
  deleteAdminCategory,
  updateAdminCategory,
} from "./adminCategoryService";

interface UpdateCategoryVariables {
  readonly slug: string;
  readonly data: Partial<CategoryInput>;
}

/** Обновляет дерево и справочник категорий в форме книги. */
async function refreshCategories(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["admin-categories"] }),
    queryClient.invalidateQueries({ queryKey: ["admin-book-references"] }),
  ]);
}

/** Создаёт категорию и обновляет дерево. */
export function useCreateCategoryMutation(): UseMutationResult<SavedCategory, Error, CategoryInput> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminCategory,
    onSuccess: () => refreshCategories(queryClient),
  });
}

/** Изменяет или переносит категорию и обновляет дерево. */
export function useUpdateCategoryMutation(): UseMutationResult<
  SavedCategory,
  Error,
  UpdateCategoryVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, data }) => updateAdminCategory(slug, data),
    onSuccess: () => refreshCategories(queryClient),
  });
}

/** Удаляет категорию по slug и обновляет дерево. */
export function useDeleteCategoryMutation(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminCategory,
    onSuccess: () => refreshCategories(queryClient),
  });
}
