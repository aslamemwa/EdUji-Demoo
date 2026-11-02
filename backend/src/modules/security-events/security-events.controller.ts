import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateSecurityEventDto } from './dto/create-security-event.dto';
import { QuerySecurityEventDto } from './dto/query-security-event.dto';
import { SecurityEventAuthGuard } from './guards/security-event-auth.guard';
import { SecurityEventsService } from './security-events.service';

@Controller('security-events')
export class SecurityEventsController {
  constructor(private readonly securityEventsService: SecurityEventsService) {}

  @Post()
  @UseGuards(SecurityEventAuthGuard)
  async recordEvent(
    @Body() dto: CreateSecurityEventDto,
    @Req() req: any,
  ) {
    const studentId = req.student?.sub || req.student?.student_uid || req.attempt?.student_id;
    const attemptId = dto.exam_attempt_id || req.attempt?.attempt_id;

    const data = await this.securityEventsService.recordEvent(
      {
        ...dto,
        exam_attempt_id: attemptId,
      },
      studentId,
    );

    return {
      success: true,
      message: 'Insiden keamanan berhasil dicatat.',
      data: {
        id: data.id,
        event_type: data.event_type,
        occurred_at: data.occurred_at,
      },
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER', 'ADMIN')
  async getEvents(@Query() query: QuerySecurityEventDto) {
    const result = await this.securityEventsService.queryEvents(query);
    return {
      success: true,
      data: result.data,
      meta: result.meta,
    };
  }
}
