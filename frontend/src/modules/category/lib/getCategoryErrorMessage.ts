import { getApiErrorCode } from "@/shared/api/getApiErrorCode";

const DEFAULT_MESSAGE = "Не удалось сохранить изменения. Попробуйте ещё раз";

const MESSAGES: ReadonlyMap<string, string> = new Map([
  ["CATEGORY_ALREADY_EXIST", "Категория с таким slug уже есть"],
  ["CATEGORY_NOT_EXIST", "Категория не найдена — возможно, её уже удалили"],
  ["PARENT_CATEGORY_NOT_EXIST", "Родительская категория не найдена"],
  ["CATEGORY_CYCLE", "Категорию нельзя вложить в саму себя или в её подкатегорию"],
  ["CATEGORY_HAS_CHILDREN", "Сначала перенесите или удалите подкатегории"],
  ["CATEGORY_HAS_PRODUCTS", "В категории есть товары, удалить её нельзя"],
  ["CATEGORY_HAS_BOOKS", "В категории есть книги, удалить её нельзя"],
]);

/** Переводит код ошибки категорий в текст для пользователя. */
export function getCategoryErrorMessage(error: unknown): string {
  const errorCode = getApiErrorCode(error);

  return (errorCode && MESSAGES.get(errorCode)) || DEFAULT_MESSAGE;
}
