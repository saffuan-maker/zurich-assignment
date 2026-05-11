import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { CustomerModule } from './customer/customer.module';
import { MetricsModule } from './metrics/metrics.module';
import { Customer } from './customer/customer.entity';
import { RoleMiddleware } from './middleware/role.middleware';
import { AsyncModule } from './async/async.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MetricsModule,
    // Rate limiter — max 100 requests per 60s per IP
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_NAME', 'customer_billing_portal'),
        entities: [Customer],
        synchronize: true,
        // Connection pool — handles concurrent requests efficiently
        extra: {
          max: 20,              // max pool size
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 2000,
        },
      }),
      inject: [ConfigService],
    }),
    CustomerModule,
    AsyncModule,
  ],
  providers: [
    // Apply rate limiter globally to all routes
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RoleMiddleware)
      .forRoutes(
        { path: 'customers', method: RequestMethod.ALL },
        { path: 'customers/*', method: RequestMethod.ALL },
        { path: 'applications', method: RequestMethod.ALL },
        { path: 'applications/*', method: RequestMethod.ALL },
      );
  }
}
