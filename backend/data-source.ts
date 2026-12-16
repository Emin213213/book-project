  import { DataSource } from 'typeorm';
import { Book } from '@/product/domain/entities/book.entity';
import { User } from '@/auth/domain/entities/user.entity';
import {Session} from "@/auth/domain/entities/session.entity";
  import {Category} from "@/product/domain/entities/category.entity";
  import {Author} from "@/product/domain/entities/author.entity";
  import {Role} from "@/auth/domain/entities/role.entity";
  import {Permission} from "@/auth/domain/entities/permission.entity";
  import {Network} from "@/auth/domain/entities/network.entity";

export default new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: 'root',
  database: 'book_shop',
  entities: [Book, User,Session,Category,Author,Role,Permission,Network],
  migrations: ['migrations/*{.ts,.js}'],
  synchronize:false
});
