import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { AuthModule } from './modules/auth/auth.module';
import { ExamAccessModule } from './modules/exam-access/exam-access.module';
import { ExamsModule } from './modules/exams/exams.module';
import { GradingModule } from './modules/grading/grading.module';
import { HealthModule } from './modules/health/health.module';
import { MasterDataModule } from './modules/master-data/master-data.module';
import { OperationalSessionModule } from './modules/operational-session/operational-session.module';
import { QuestionsModule } from './modules/questions/questions.module';
import { RemedialGrantsModule } from './modules/remedial-grants/remedial-grants.module';
import { SchedulerModule } from './modules/scheduler/scheduler.module';
import { SecurityEventsModule } from './modules/security-events/security-events.module';
import { StudentExamModule } from './modules/student-exam/student-exam.module';
import { StudentsModule } from './modules/students/students.module';
import { MediaModule } from './modules/media/media.module';
import { ExportModule } from './modules/export/export.module';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    ScheduleModule.forRoot(),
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
    AuditLogsModule,
    SecurityEventsModule,
    SchedulerModule,
    MediaModule,
    ExportModule,
  ],
})
export class AppModule {}
