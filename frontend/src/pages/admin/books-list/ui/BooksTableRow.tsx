import { Link } from "react-router-dom";

import { ACCESS_PERMISSION, useAccess } from "@/modules/access";
import type { AdminBook } from "@/modules/book";
import tableStyles from "@/shared/ui/admin-table/AdminTable.module.css";
import Icon from "@/shared/ui/Icon.tsx";

import styles from "./BooksListPage.module.css";

interface BooksTableRowProps {
  book: AdminBook;
}

export function BooksTableRow({ book }: BooksTableRowProps): React.JSX.Element {
  const { canAccess } = useAccess();

  return (
    <tr>
      <td>
        {book.cover && (
          <div className={tableStyles.tableCover}>
            <img src={book.cover} alt={book.title} />
          </div>
        )}
      </td>
      <td>
        {canAccess(ACCESS_PERMISSION.UPDATE_BOOKS) ? (
          <Link to={`/admin/books/${book.slug}/edit`}>
            <strong>{book.title}</strong>
          </Link>
        ) : (
          <strong>{book.title}</strong>
        )}
      </td>
      <td>
        {book.authors
          .map((author) => `${author.firstName} ${author.lastName}`)
          .join(", ")}
      </td>
      <td>
        <span className={tableStyles.categoryBadge}>{book.category.title}</span>
      </td>
      <td>{book.price} ₴</td>
      <td>
        <span className={styles.stockNum}>{book.realQuantity} шт.</span>
      </td>
      <td>
        <div className={tableStyles.tableActions}>
          <button
            type="button"
            className={tableStyles.btnTable}
            title="Просмотреть"
          >
            <Icon name="visibility" />
          </button>
          {canAccess(ACCESS_PERMISSION.UPDATE_BOOKS) && (
            <button
              type="button"
              className={`${tableStyles.btnTable} ${tableStyles.btnEdit}`}
              title="Редактировать"
            >
              <Icon name="edit" />
            </button>
          )}
          {canAccess(ACCESS_PERMISSION.DELETE_BOOKS) && (
            <button
              type="button"
              className={`${tableStyles.btnTable} ${tableStyles.btnDelete}`}
              title="Удалить"
            >
              <Icon name="delete_outline" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
