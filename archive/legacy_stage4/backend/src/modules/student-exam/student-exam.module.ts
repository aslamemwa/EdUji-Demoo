import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseModule } from '../../database/database.module';
import { ExamAccessModule } from '../exam-access/exam-access.module';
import { OperationalSessionModule } from '../operational-session/operational-session.module';
import { StudentsModule } from '../students/students.module';
import { AttemptAuthGuard } from './guards/attempt-auth.guard';
import { StudentExamController } from './student-exam.controller';
import { StudentExamService } from './student-exam.service';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule,
    StudentsModule,
    ExamAccessModule,
    OperationalSessionModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '8h',
        },
      }),
    }),
  ],
  controllers: [StudentExamController],
  providers: [StudentExamService, AttemptAuthGuard],
  exports: [StudentExamService, AttemptAuthGuard],
})
export class StudentExamModule {}
