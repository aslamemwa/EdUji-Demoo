import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { StudentAuthGuard, StudentJwtPayload } from '../students/guards/student-auth.guard';
import { CurrentStudent } from './decorators/current-student.decorator';
import { AutosaveAnswersDto } from './dto/autosave-answers.dto';
import { ResumeAttemptDto } from './dto/resume-attempt.dto';
import { StartAttemptDto } from './dto/start-attempt.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { AttemptAuthGuard } from './guards/attempt-auth.guard';
import { StudentExamService } from './student-exam.service';

@Controller('student-exam')
export class StudentExamController {
  constructor(private readonly studentExamService: StudentExamService) {}

  // ============================================================================
  // 0. DAFTAR UJIAN TERBUKA SISWA (GET /student-exam/exams - A04 ST4-13)
  // ============================================================================
  @Get('exams')
  @UseGuards(StudentAuthGuard)
  async getAvailableExams(@CurrentStudent() student: StudentJwtPayload) {
    const data = await this.studentExamService.getAvailableExams(student);
    return {
      success: true,
      data,
    };
  }

  // ============================================================================
  // 1. MULAI UJIAN BARU
  // Mendukung POST /student-exam/exams/:id/start & /student-exam/exams/:id/attempts/start
  // ============================================================================
  @Post(['exams/:id/start', 'exams/:id/attempts/start'])
  @UseGuards(StudentAuthGuard)
  @HttpCode(HttpStatus.OK)
  async startAttempt(
    @Param('id') examId: string,
    @Body() dto: StartAttemptDto,
    @CurrentStudent() student: StudentJwtPayload,
  ) {
    return this.studentExamService.startAttempt(examId, dto, student);
  }

  // ============================================================================
  // 2. SAMBUNG PENGERJAAN UJIAN (RESUME ATTEMPT - F-01 MULTI-DEVICE)
  // ============================================================================
  @Post('attempts/:id/resume')
  @UseGuards(StudentAuthGuard)
  @HttpCode(HttpStatus.OK)
  async resumeAttempt(
    @Param('id') attemptId: string,
    @Body() dto: ResumeAttemptDto,
    @CurrentStudent() student: StudentJwtPayload,
  ) {
    return this.studentExamService.resumeAttempt(attemptId, dto, student);
  }

  // ============================================================================
  // 3. AUTOSAVE JAWABAN PARSIAL (F-01, F-03 IDEMPOTENT)
  // ============================================================================
  @Put('attempts/:id/answers')
  @UseGuards(AttemptAuthGuard)
  async autosaveAnswers(
    @Param('id') attemptId: string,
    @Body() dto: AutosaveAnswersDto,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return this.studentExamService.autosaveAnswers(attemptId, dto, idempotencyKey);
  }

  // ============================================================================
  // 4. PENGUMPULAN FINAL UJIAN (SUBMIT ATTEMPT)
  // ============================================================================
  @Post('attempts/:id/submit')
  @UseGuards(AttemptAuthGuard)
  @HttpCode(HttpStatus.OK)
  async submitAttempt(
    @Param('id') attemptId: string,
    @Body() dto: SubmitAttemptDto,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return this.studentExamService.submitAttempt(attemptId, dto, idempotencyKey);
  }

  // ============================================================================
  // 5. VISIBILITAS HASIL PENGERJAAN SISWA (GET /attempts/:id/result - D-54)
  // ============================================================================
  @Get('attempts/:id/result')
  @UseGuards(StudentAuthGuard)
  async getAttemptResult(
    @Param('id') attemptId: string,
    @CurrentStudent() student: StudentJwtPayload,
  ) {
    return this.studentExamService.getAttemptResult(attemptId, student);
  }
}
