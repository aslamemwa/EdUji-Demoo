import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QueryQuestionDto } from './dto/query-question.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('questions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  /**
   * Menampilkan daftar butir soal dengan filter dan paginasi
   */
  @Roles('TEACHER', 'ADMIN')
  @Get()
  async getQuestions(@Query() query: QueryQuestionDto) {
    return this.questionsService.getQuestions(query);
  }

  /**
   * Mengambil detail satu butir soal
   */
  @Roles('TEACHER', 'ADMIN')
  @Get(':id')
  async getQuestionById(@Param('id') id: string) {
    return this.questionsService.getQuestionById(id);
  }

  /**
   * Membuat butir soal baru (4 Tipe: PG, BS, JS, ES - D-64, D-72)
   */
  @Roles('TEACHER', 'ADMIN')
  @Post()
  async createQuestion(
    @Body() dto: CreateQuestionDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.questionsService.createQuestion(dto, actorId, ip);
  }

  /**
   * Memperbarui butir soal
   */
  @Roles('TEACHER', 'ADMIN')
  @Patch(':id')
  @Put(':id')
  async updateQuestion(
    @Param('id') id: string,
    @Body() dto: UpdateQuestionDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.questionsService.updateQuestion(id, dto, actorId, ip);
  }

  /**
   * Menghapus butir soal
   */
  @Roles('TEACHER', 'ADMIN')
  @Delete(':id')
  async deleteQuestion(
    @Param('id') id: string,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.questionsService.deleteQuestion(id, actorId, ip);
  }
}
