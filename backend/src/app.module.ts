import {join} from 'path';
import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {BookModule} from '@/product/book.module';
import {UserModule} from '@/auth/user.module';
import {CommonModule} from './common/common.module';
import {ConfigModule} from "@nestjs/config";
import {appConfig} from "@/common/infrastructure/config/app.config";


@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [appConfig]
        }),

        TypeOrmModule.forRoot({
            type: 'mysql',
            host: 'localhost',
            port: 3306,
            username: 'root',
            password: 'root',
            database: 'book_shop',
            entities: [join(__dirname, '**', '*.entity{.ts,.js}')],
            migrations: [join(__dirname, '..', 'migrations', '*{.ts,.js}')],
            synchronize: false,
        }),
        CommonModule,
        UserModule,
        BookModule

    ],
})
export class AppModule {
}
