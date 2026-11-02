import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { ExamAccessModule } from './modules/exam-access/exam-access.module';
import { ExamsModule } from './modules/exams/exams.module';
import { GradingModule } from './modules/grading/grading.module';
import { HealthModule } from './modules/health/health.module';
import { MasterDataModule } from './modules/master-data/master-data.module';
import { OperationalSessionModule } from './modules/operational-session/operational-session.module';
import { QuestionsModule } from './modules/questions/questions.module';
import { RemedialGrantsModule } from './modules/remedial-grants/remedial-grants.module';
import { StudentExamModule } from './modules/student-exam/student-exam.module';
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
    OperationalSessionModule,
    ExamAccessModule,
    RemedialGrantsModule,
    StudentExamModule,
    GradingModule,
  ],
})
export class AppModule {}
