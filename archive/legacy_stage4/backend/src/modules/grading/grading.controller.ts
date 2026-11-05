import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { BatchGradeAnswersDto } from './dto/batch-grade-answers.dto';
import { GradeAnswerDto } from './dto/grade-answer.dto';
import { PublishExamDto } from './dto/publish-exam.dto';
import { GradingService } from './grading.service';

@Controller('teacher')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TEACHER')
export class GradingController {
  constructor(private readonly gradingService: GradingService) {}

  // ============================================================================
  // 1. ANTREAN PENILAIAN GURU (GET /teacher/grading/exams/:examId/attempts)
  // ============================================================================
  @Get('grading/exams/:examId/attempts')
  async getGradingQueue(
    @Param('examId') examId: string,
    @Query('class_group_id') classGroupId?: string,
    @Query('grading_state') gradingState?: string,
    @Query('arrival_status') arrivalStatus?: string,
    @Query('is_published') isPublished?: string,
  ) {
    return this.gradingService.getGradingQueue(examId, {
      class_group_id: classGroupId,
      grading_state: gradingState,
      arrival_status: arrivalStatus,
      is_published: isPublished,
    });
  }

  // ============================================================================
  // 2. LEMBAR PERIKSA DETAIL (GET /teacher/grading/attempts/:attemptId)
  // ============================================================================
  @Get('grading/attempts/:attemptId')
  async getAttemptDetailForGrading(@Param('attemptId') attemptId: string) {
    return this.gradingService.getAttemptDetailForGrading(attemptId);
  }

  // ============================================================================
  // 3. KOREKSI NILAI BUTIR SOAL (PATCH /teacher/grading/attempts/:attemptId/answers/:answerId)
  // ============================================================================
  @Patch('grading/attempts/:attemptId/answers/:answerId')
  async gradeAnswer(
    @Param('attemptId') attemptId: string,
    @Param('answerId') answerId: string,
    @Body() dto: GradeAnswerDto,
    @CurrentUser('id') teacherId: string,
  ) {
    return this.gradingService.gradeAnswer(attemptId, answerId, dto, teacherId);
  }

  // ============================================================================
  // 4. KOREKSI MASSAL JAWABAN (POST /teacher/grading/attempts/:attemptId/batch-grade)
  // ============================================================================
  @Post('grading/attempts/:attemptId/batch-grade')
  @HttpCode(HttpStatus.OK)
  async batchGradeAnswers(
    @Param('attemptId') attemptId: string,
    @Body() dto: BatchGradeAnswersDto,
    @CurrentUser('id') teacherId: string,
  ) {
    return this.gradingService.batchGradeAnswers(attemptId, dto, teacherId);
  }

  // ============================================================================
  // 5. PUBLIKASI HASIL UJIAN INDIVIDUAL (POST /teacher/publish/attempts/:attemptId)
  // ============================================================================
  @Post('publish/attempts/:attemptId')
  @HttpCode(HttpStatus.OK)
  async publishAttempt(
    @Param('attemptId') attemptId: string,
    @CurrentUser('id') teacherId: string,
  ) {
    return this.gradingService.publishAttempt(attemptId, teacherId);
  }

  // ============================================================================
  // 6. PUBLIKASI HASIL UJIAN MASSAL (POST /teacher/publish/exams/:examId)
  // ============================================================================
  @Post('publish/exams/:examId')
  @HttpCode(HttpStatus.OK)
  async publishExam(
    @Param('examId') examId: string,
    @Body() dto: PublishExamDto,
    @CurrentUser('id') teacherId: string,
  ) {
    return this.gradingService.publishExam(examId, dto, teacherId);
  }

  // ============================================================================
  // 7. PEMBATALAN PUBLIKASI (POST /teacher/publish/attempts/:attemptId/unpublish)
  // ============================================================================
  @Post('publish/attempts/:attemptId/unpublish')
  @HttpCode(HttpStatus.OK)
  async unpublishAttempt(
    @Param('attemptId') attemptId: string,
    @CurrentUser('id') teacherId: string,
  ) {
    return this.gradingService.unpublishAttempt(attemptId, teacherId);
  }
}
