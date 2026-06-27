import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { APP_GUARD } from '@nestjs/core';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CustomersModule } from './customers/customers.module';
import { PipelineModule } from './pipeline/pipeline.module';
import { TicketsModule } from './tickets/tickets.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ReportsModule } from './reports/reports.module';
import { ActivitiesModule } from './activities/activities.module';
import { OrganizationModule } from './organization/organization.module';
import { BillingModule } from './billing/billing.module';
import { EmailModule } from './email/email.module';
import { WorkflowsModule } from './workflows/workflows.module';
import { ApiKeysModule } from './api-keys/api-keys.module';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DATABASE_HOST') || 'localhost',
        port: config.get<number>('DATABASE_PORT') || 5432,
        username: config.get<string>('DATABASE_USER') || 'postgres',
        password: config.get<string>('DATABASE_PASSWORD') || 'postgres',
        database: config.get<string>('DATABASE_NAME') || 'flowcrest_saas',
        synchronize: true,
        logging: false,
        autoLoadEntities: true,
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST') || 'localhost',
          port: config.get<number>('REDIS_PORT') || 6379,
        },
      }),
    }),
    EmailModule,
    OrganizationModule,
    AuthModule,
    UsersModule,
    CustomersModule,
    PipelineModule,
    TicketsModule,
    DashboardModule,
    ReportsModule,
    ActivitiesModule,
    BillingModule,
    WorkflowsModule,
    ApiKeysModule,
    SuperAdminModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AppModule {}
