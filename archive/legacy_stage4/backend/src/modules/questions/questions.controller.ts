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
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionsService } from './questions.service';

@Controller('questions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'TEACHER')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get()
  async getAll(
    @Query('subject_id') subjectId?: string,
    @Query('question_type') questionType?: string,
    @Query('search') search?: string,
    @Query('include_inactive') includeInactive?: string,
  ) {
    const isInactive = includeInactive === 'true' || includeInactive === '1';
    const data = await this.questionsService.getQuestions({
      subject_id: subjectId,
      question_type: questionType,
      search,
      include_inactive: isInactive,
    });
    return {
      success: true,
      data,
    };
  }

  @Get(':id')
  async getById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.questionsService.getQuestionById(id);
    return {
      success: true,
      data,
    };
  }

  @Post()
  @Roles('TEACHER')
  async create(
    @Body() dto: CreateQuestionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.questionsService.createQuestion(dto, user.id);
    return {
      success: true,
      data,
      message: 'Butir soal berhasil dibuat.',
    };
  }

  @Patch(':id')
  @Roles('TEACHER')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQuestionDto,
  ) {
    const data = await this.questionsService.updateQuestion(id, dto);
    return {
      success: true,
      data,
      message: 'Butir soal berhasil diperbarui.',
    };
  }

  @Delete(':id')
  @Roles('TEACHER')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.questionsService.deleteQuestion(id);
  }
}
