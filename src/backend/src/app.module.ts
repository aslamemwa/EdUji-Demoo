import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { MasterDataModule } from './modules/master-data/master-data.module';
import { StudentsModule } from './modules/students/students.module';
import { MediaModule } from './modules/media/media.module';
import { QuestionsModule } from './modules/questions/questions.module';
import { ExamsModule } from './modules/exams/exams.module';
import { ExportModule } from './modules/export/export.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.example'],
    }),
    DatabaseModule,
    HealthModule,
    AuthModule,
    MasterDataModule,
    StudentsModule,
    MediaModule,
    QuestionsModule,
    ExamsModule,
    ExportModule,
  ],
})
export class AppModule {}
