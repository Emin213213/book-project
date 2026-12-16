import {Inject, Injectable, OnApplicationShutdown} from "@nestjs/common";
import {createKeyv, type Keyv} from "@keyv/redis";
import {ConfigReader} from "@/common/application/services/config.reader";
import {ILoggerService} from "@/common/application/services/tokens";
import type {CacheServiceInterface} from "@/common/domain/contracts/cache.service.interface";
import type {LoggerServiceInterface} from "@/common/domain/contracts/logger.service.interface";


@Injectable()
export class CacheService implements OnApplicationShutdown, CacheServiceInterface {
    private readonly store: Keyv;

    constructor(
        configReader: ConfigReader,
        @Inject(ILoggerService) private readonly logger: LoggerServiceInterface,

    ) {
        this.store = createKeyv(configReader.getRedisUrl());

        this.store.on('error', (error: unknown) => {
            this.logger.error('Redis error', error);
        });
    }

    async clear(): Promise<void> {
        await this.store.clear()
    }

    async del(key: string): Promise<void> {
        await this.store.delete(key)
    }

    async get<T>(key: string): Promise<T | undefined> {
        return await this.store.get<T>(key)
    }

    async set<T>(key: string, value: T,ttl?:number): Promise<void> {
        await this.store.set(key, value, ttl)
    }

    public async onApplicationShutdown(): Promise<void> {
        await this.store.disconnect();
    }
}