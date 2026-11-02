import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { StudentsModule } from './modules/students/students.module';

@Module({
  imports: [AppConfigModule, DatabaseModule, HealthModule, AuthModule, StudentsModule],
})
export class AppModule {}
