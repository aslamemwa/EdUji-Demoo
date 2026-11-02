import {
  Body,
  Controller,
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
import { CreateRemedialGrantDto } from './dto/create-remedial-grant.dto';
import { RevokeRemedialGrantDto } from './dto/revoke-remedial-grant.dto';
import { RemedialGrantsService } from './remedial-grants.service';

@Controller('remedial-grants')
export class RemedialGrantsController {
  constructor(private readonly remedialGrantsService: RemedialGrantsService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'TEACHER')
  async getGrants(
    @Query('exam_id') examId?: string,
    @Query('student_id') studentId?: string,
    @Query('status') status?: string,
  ) {
    const data = await this.remedialGrantsService.getGrants({
      exam_id: examId,
      student_id: studentId,
      status,
    });
    return {
      success: true,
      data,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER')
  async createGrant(
    @Body() dto: CreateRemedialGrantDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.remedialGrantsService.createGrant(dto, user.id);
    return {
      success: true,
      data,
      message: 'Izin remedial berhasil diterbitkan.',
    };
  }

  @Patch(':id/revoke')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER')
  async revokeGrant(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RevokeRemedialGrantDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.remedialGrantsService.revokeGrant(id, user.id, dto?.note);
    return {
      success: true,
      data,
      message: 'Izin remedial berhasil dicabut.',
    };
  }
}
