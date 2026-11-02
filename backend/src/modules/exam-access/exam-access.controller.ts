import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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
import { CreateExamClassAccessDto } from './dto/create-exam-class-access.dto';
import { EvaluateAccessDto } from './dto/evaluate-access.dto';
import { OverrideExamClassAccessDto } from './dto/override-exam-class-access.dto';
import { UpdateExamClassAccessDto } from './dto/update-exam-class-access.dto';
import { ExamAccessService } from './exam-access.service';

@Controller('exam-access')
export class ExamAccessController {
  constructor(private readonly examAccessService: ExamAccessService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'TEACHER')
  async getList(
    @Query('exam_id') examId?: string,
    @Query('class_group_id') classGroupId?: string,
    @Query('access_status') accessStatus?: string,
  ) {
    const data = await this.examAccessService.getAccessList({
      exam_id: examId,
      class_group_id: classGroupId,
      access_status: accessStatus,
    });
    return {
      success: true,
      data,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'TEACHER')
  async getById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.examAccessService.getAccessById(id);
    return {
      success: true,
      data,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'TEACHER')
  async create(
    @Body() dto: CreateExamClassAccessDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.examAccessService.createAccess(dto, user.id);
    return {
      success: true,
      data,
      message: 'Akses kelas untuk ujian berhasil dibuat.',
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExamClassAccessDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.examAccessService.updateAccess(id, dto, user.id);
    return {
      success: true,
      data,
      message: 'Status akses kelas berhasil diperbarui.',
    };
  }

  @Post(':id/override')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async override(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: OverrideExamClassAccessDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.examAccessService.overrideAccess(
      id,
      dto.override_status,
      user.id,
    );
    return {
      success: true,
      data,
      message: `Override manual ${dto.override_status} berhasil diterapkan.`,
    };
  }

  @Post(':id/reset-override')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async resetOverride(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.examAccessService.resetOverride(id, user.id);
    return {
      success: true,
      data,
      message: 'Override manual berhasil di-reset ke jadwal otomatis.',
    };
  }

  @Post('evaluate')
  @HttpCode(HttpStatus.OK)
  async evaluate(@Body() dto: EvaluateAccessDto) {
    const data = await this.examAccessService.evaluateAccess(dto);
    return {
      success: true,
      data,
    };
  }
}
