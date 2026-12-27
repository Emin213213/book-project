import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";

import { useUserStore } from "@/modules/user";
import type { CategoryNode } from "../model/category-node.types";
import { getCategoryTree } from "./adminCategoryService";

/** Возвращает дерево категорий для админки. */
export function useCategoryTreeQuery(
  enabled = true,
): UseQueryResult<readonly CategoryNode[], Error> {
  const accessToken = useUserStore((state) => state.accessToken);
  const authSessionId = useUserStore((state) => state.authSessionId);

  return useQuery({
    queryKey: ["admin-categories", "tree", { session: authSessionId }],
    enabled: enabled && Boolean(accessToken),
    queryFn: ({ signal }) => getCategoryTree(signal),
  });
}
