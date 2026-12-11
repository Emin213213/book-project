import dataSource from '../../../../data-source';
import {seedAuthors} from '@/product/infrastructure/seeds/authors.seed';
import {seedBooks} from '@/product/infrastructure/seeds/books.seed';
import {seedCategories} from '@/product/infrastructure/seeds/categories.seed';
import {withSeedDataSource} from '@/product/infrastructure/seeds/seed.helpers';
import {PermissionSeeder} from "@/auth/infrastructure/seed/permission.seed";

void withSeedDataSource(dataSource, async (db) => {
    await seedCategories(db);
    await seedAuthors(db);
    await seedBooks(db);
    await new PermissionSeeder(db).run();
}).catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
