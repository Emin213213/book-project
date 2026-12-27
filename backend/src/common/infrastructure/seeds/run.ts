import dataSource from '../../../../data-source';
import {seedCategories} from '@/product/infrastructure/seeds/categories.seed';
import {withSeedDataSource} from '@/product/infrastructure/seeds/seed.helpers';
import {PermissionSeeder} from "@/auth/infrastructure/seed/permission.seed";

void withSeedDataSource(dataSource, async (db) => {
    await seedCategories(db);
    await new PermissionSeeder(db).run();
}).catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
