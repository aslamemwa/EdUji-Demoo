import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { ExamsModule } from './modules/exams/exams.module';
import { HealthModule } from './modules/health/health.module';
import { MasterDataModule } from './modules/master-data/master-data.module';
import { QuestionsModule } from './modules/questions/questions.module';
import { StudentsModule } from './modules/students/students.module';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    HealthModule,
    AuthModule,
    StudentsModule,
    MasterDataModule,
    QuestionsModule,
    ExamsModule,
  ],
})
export class AppModule {}
