import { Link } from "react-router-dom";

import { ACCESS_PERMISSION, useAccess } from "@/modules/access";
import { useAdminBooksQuery } from "@/modules/book";
import AdminHeader from "@/shared/ui/admin-header/AdminHeader.tsx";
import Icon from "@/shared/ui/Icon.tsx";

import { useBooksListSearch } from "../model/useBooksListSearch";
import styles from "./BooksListPage.module.css";
import { BooksTable } from "./BooksTable";
import { BooksToolbar } from "./BooksToolbar";

export default function BooksListPage(): React.JSX.Element {
  const { canAccess } = useAccess();

  const { search, setSearch } = useBooksListSearch();

  const { books, total, isError, isPending } = useAdminBooksQuery(search);

  return (
    <>
      <AdminHeader title="Книги">
        {canAccess(ACCESS_PERMISSION.CREATE_BOOKS) && (
          <Link to="/admin/books/add" className={styles.btnPrimary}>
            <Icon name="add" /> Додати книгу
          </Link>
        )}
      </AdminHeader>

      <BooksToolbar search={search} total={total} onSearchChange={setSearch} />

      <BooksTable books={books} isError={isError} isPending={isPending} />
    </>
  );
}
