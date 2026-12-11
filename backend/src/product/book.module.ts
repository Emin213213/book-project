import { UserModule } from "@/auth/user.module";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Book } from "./domain/entities/book.entity";
import { BookRepository } from "./infrastructure/book.repository";
import { BookController } from "./infrastructure/http/admin/book.controller";
import { BOOK_REPOSITORY } from "./domain/repositories/book.repository.interface";
import { FindAllBooksAction } from "./application/actions/book/find-all-books.action";
import { CreateBookAction } from "./application/actions/book/create-book.action";
import { UpdateBookAction } from "./application/actions/book/update-book.action";
import { DeleteBookAction } from "./application/actions/book/delete-book.action";
import { CategoryController } from "@/product/infrastructure/http/admin/category.controller";
import { RouterModule } from "@nestjs/core";
import { CreateCategoryAction } from "@/product/application/actions/category/create-category.action";
import { BOOK_CATEGORY_REPOSITORY } from "@/product/domain/repositories/category.repository.interface";
import { CategoryRepository } from "@/product/infrastructure/repository/category.repository";
import { ListAllCategoriesAction } from "@/product/application/actions/category/list-all-categories.action";
import { UpdateCategoryAction } from "@/product/application/actions/category/update-category.action";
import { DeleteCategoryAction } from "@/product/application/actions/category/delete-category.action";
import { Category } from "@/product/domain/entities/category.entity";
import { AuthorController } from "@/product/infrastructure/http/admin/author.controller";
import { AuthorsRepository } from "@/product/infrastructure/repository/authors.repository";
import { AUTHOR_REPOSITORY } from "@/product/domain/repositories/author.repository.interface";
import { Author } from "@/product/domain/entities/author.entity";
import { ListAllAuthorsAction } from "@/product/application/actions/authors/list-all-authors.action";
import { CreateAuthorAction } from "@/product/application/actions/authors/create-author.action";
import { UpdateAuthorAction } from "@/product/application/actions/authors/update-author.action";
import { AuthorAvatarStorage } from "@/product/application/service/author-avatar.storage";
import { BookCoverStorage } from "@/product/application/service/book-cover.storage";

@Module({
  imports: [
    UserModule,
    TypeOrmModule.forFeature([Book, Category, Author]),
    RouterModule.register([
      {
        path: "book",
        module: BookModule,
      },
    ]),
  ],
  controllers: [BookController, CategoryController, AuthorController],
  providers: [
    FindAllBooksAction,
    CreateBookAction,
    ListAllCategoriesAction,
    DeleteCategoryAction,
    UpdateCategoryAction,
    UpdateBookAction,
    DeleteBookAction,
    ListAllAuthorsAction,
    CreateCategoryAction,
    CreateAuthorAction,
    UpdateAuthorAction,
    AuthorAvatarStorage,
    BookCoverStorage,
    AuthorsRepository,
    {
      provide: BOOK_REPOSITORY,
      useClass: BookRepository,
    },
    {
      provide: AUTHOR_REPOSITORY,
      useExisting: AuthorsRepository,
    },
    CategoryRepository,
    {
      provide: BOOK_CATEGORY_REPOSITORY,
      useExisting: CategoryRepository,
    },
  ],
})
export class BookModule {}
