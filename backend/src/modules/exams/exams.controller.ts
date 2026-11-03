import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AddExamQuestionDto } from './dto/add-exam-question.dto';
import { BatchAddExamQuestionsDto } from './dto/batch-add-exam-questions.dto';
import { CreateExamDto } from './dto/create-exam.dto';
import { ReorderExamQuestionsDto } from './dto/reorder-exam-questions.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { ExamsService } from './exams.service';

@Controller('exams')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'TEACHER')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Get()
  async getAll(
    @Query('subject_id') subjectId?: string,
    @Query('is_archived') isArchived?: string,
  ) {
    const isArch = isArchived === 'true' || isArchived === '1';
    const data = await this.examsService.getExams({
      subject_id: subjectId,
      is_archived: isArch,
    });
    return {
      success: true,
      data,
    };
  }

  @Get(':id')
  async getById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.examsService.getExamById(id);
    return {
      success: true,
      data,
    };
  }

  @Post()
  @Roles('TEACHER')
  async create(
    @Body() dto: CreateExamDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.examsService.createExam(dto, user.id);
    return {
      success: true,
      data,
      message: 'Wadah ujian berhasil dibuat.',
    };
  }

  @Patch(':id')
  @Roles('TEACHER')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExamDto,
  ) {
    const data = await this.examsService.updateExam(id, dto);
    return {
      success: true,
      data,
      message: 'Wadah ujian berhasil diperbarui.',
    };
  }

  @Delete(':id')
  @Roles('TEACHER')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.examsService.deleteExam(id);
  }

  @Post(':id/questions')
  @Roles('TEACHER')
  async addQuestion(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddExamQuestionDto,
  ) {
    const data = await this.examsService.addQuestionToExam(id, dto);
    return {
      success: true,
      data,
      message: 'Soal berhasil ditautkan ke ujian.',
    };
  }

  @Post(':id/questions/batch')
  @Roles('TEACHER')
  async batchAddQuestions(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: BatchAddExamQuestionsDto,
  ) {
    const data = await this.examsService.batchAddQuestionsToExam(id, dto);
    return {
      success: true,
      count: data.length,
      data,
      message: `${data.length} soal berhasil ditautkan ke ujian.`,
    };
  }

  @Delete(':id/questions/:questionId')
  @Roles('TEACHER')
  async removeQuestion(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('questionId', ParseUUIDPipe) questionId: string,
  ) {
    return this.examsService.removeQuestionFromExam(id, questionId);
  }

  @Patch(':id/questions/reorder')
  @Roles('TEACHER')
  async reorderQuestions(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReorderExamQuestionsDto,
  ) {
    const data = await this.examsService.reorderExamQuestions(id, dto);
    return {
      success: true,
      data,
      message: 'Urutan soal berhasil diperbarui.',
    };
  }

  // ============================================================================
  // PEMANTAUAN ATTEMPT READ-ONLY BAGI ADMIN & GURU (D-71)
  // ============================================================================
  @Get(':id/monitoring')
  async getMonitoring(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('class_group_id') classGroupId?: string,
  ) {
    const data = await this.examsService.getExamMonitoring(id, classGroupId);
    return {
      success: true,
      data,
    };
  }
}
